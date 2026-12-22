import environmentVariables from '../../environment-variables'

const PUBLISHED_STATE = 'published'
const REQUEST_TIMEOUT_MS = 5000

/** Just enough of a Keystone `Post` item to decide what to purge. */
type PostLike = { readonly [field: string]: unknown } | null | undefined

function readSlug(post: PostLike): string | undefined {
  const slug = post?.slug
  return typeof slug === 'string' && slug.length > 0 ? slug : undefined
}

/**
 * The article slugs whose frontend cache a mutation invalidates.
 *
 * Both sides are checked, because unpublishing has to purge the page just as
 * publishing does, and a rename while published leaves the old URL cached.
 * Returns an empty list when the post was never visible to readers.
 */
export function articleRevalidationSlugs(
  originalItem: PostLike,
  item: PostLike
): string[] {
  const wasPublished = originalItem?.state === PUBLISHED_STATE
  const isPublished = item?.state === PUBLISHED_STATE
  if (!wasPublished && !isPublished) return []

  const slugs = new Set<string>()
  for (const slug of [readSlug(originalItem), readSlug(item)]) {
    if (slug) slugs.add(slug)
  }
  return [...slugs]
}

/**
 * Asks the frontend to purge those articles. Never throws: a cache that could
 * not be purged is not a reason to fail an editor's save, and the frontend
 * revalidate window is the fallback.
 */
export async function revalidateArticles(slugs: string[]): Promise<void> {
  if (slugs.length === 0) return

  // Everything below sits inside the try, including the config read, so this
  // function cannot reject into the awaited `afterOperation` hook.
  try {
    const { url, secret } = environmentVariables.frontendRevalidation
    if (!url || !secret) {
      console.warn(
        `Skipped frontend revalidation of ${slugs.join(', ')}: FRONTEND_REVALIDATE_URL or FRONTEND_REVALIDATE_SECRET is unset`
      )
      return
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-revalidate-secret': secret,
      },
      body: JSON.stringify({ slugs }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
    if (!response.ok) {
      console.error(
        `Frontend revalidation of ${slugs.join(', ')} returned ${response.status}`
      )
    }
  } catch (error) {
    console.error(`Frontend revalidation of ${slugs.join(', ')} failed:`, error)
  }
}
