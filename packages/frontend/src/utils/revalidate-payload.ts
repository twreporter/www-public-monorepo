/**
 * Mirrors the CMS `SLUG` field, so a slug cannot smuggle anything into a cache
 * tag or a URL path. The length cap is a sanity limit, not a CMS rule.
 */
const SLUG_PATTERN = /^[a-z0-9-]{1,200}$/

/** One editor action never touches more articles than this. */
export const MAX_SLUGS = 100

export const REVALIDATE_PAYLOAD_SHAPE = `{ slugs: string[] }, 1 to ${MAX_SLUGS} CMS slugs`

/**
 * Reads the article slugs out of a revalidation request body, or returns
 * `null` when the body is not a list of plausible CMS slugs.
 */
export function parseRevalidateSlugs(body: unknown): string[] | null {
  if (typeof body !== 'object' || body === null) return null
  const { slugs } = body as { slugs?: unknown }
  if (!Array.isArray(slugs) || slugs.length === 0 || slugs.length > MAX_SLUGS) {
    return null
  }
  if (
    !slugs.every((slug) => typeof slug === 'string' && SLUG_PATTERN.test(slug))
  ) {
    return null
  }
  return slugs
}
