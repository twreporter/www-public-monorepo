import { cache } from 'react'
import { unstable_cache } from 'next/cache'
import { keystoneFetch } from '@/app/api/graphql/keystone'
import {
  ARTICLE_CACHE_TAG,
  ARTICLE_REVALIDATE_SECONDS,
  articleCacheTag,
} from '@/constants/cache'
import type { ArticleDetail } from '@/types/article-detail'

type ArticleResponse = Omit<ArticleDetail, 'relatedTopics'> & {
  relatedPostsOrderJson?: { id: string }[]
  relatedTopics: (ArticleDetail['relatedTopics'][number] & { state?: string })[]
}

// Filter at the query boundary: the frontend service account can read drafts.
// Cache only the published, filtered result, never the service-account token.
async function fetchPublishedArticle(
  slug: string
): Promise<ArticleDetail | null> {
  const query = `
    query Article($where: PostWhereInput!) {
      posts(where: $where, take: 1) {
        id slug title subtitle theme heroType isInteractiveRoute publishedDate updatedDate createdAt
        ogTitle ogDescription copyright heroSize heroCaption
        heroEmbedded brief content authorsJSON relatedPostsOrderJson
        heroImage { name imageFile { url } }
        ogImage { name imageFile { url } }
        postFollowups(orderBy: [{ publishedDate: asc }, { id: asc }]) {
          id title publishedDate content
        }
        authors { id name slug }
        tags: tagsOrdered { name slug }
        subcategories: subcategoriesOrdered {
          name slug category { name slug }
        }
        relatedTopics: relatedTopicsOrdered { title slug state }
        relatedPosts(where: { state: { equals: "published" } }) {
          id slug title isInteractiveRoute publishedDate
          ogImage { name imageFile { url } }
        }
      }
    }
  `
  const response = await keystoneFetch<{ posts: ArticleResponse[] }>(
    JSON.stringify({
      query,
      variables: {
        where: { slug: { equals: slug }, state: { equals: 'published' } },
      },
    })
  )
  if (response.errors?.length || !response.data) {
    throw new Error(
      `Failed to fetch article: ${response.errors?.map(({ message }) => message).join('; ') || 'missing data'}`
    )
  }
  const post = response.data.posts[0]
  if (!post) return null
  const { relatedPostsOrderJson, relatedTopics, ...article } = post
  const order = new Map(
    (relatedPostsOrderJson ?? []).map(({ id }, index) => [String(id), index])
  )
  article.relatedPosts.sort(
    (a, b) => (order.get(a.id) ?? Infinity) - (order.get(b.id) ?? Infinity)
  )
  return {
    ...article,
    relatedTopics: relatedTopics
      .filter((topic) => topic.state === 'published')
      .map(({ title, slug }) => ({ title, slug })),
  }
}

// `unstable_cache` is still the right primitive here on Next 15: the fetch data
// cache only covers GET requests, and this is a POST whose headers carry a
// rotating service-account cookie, so it would never get a stable cache key.
// (`'use cache'` would replace this, but it needs the experimental
// `cacheComponents` flag, so it is not an option on a stable release yet.)
//
// The wrapper is built per slug so the slug reaches both the cache key and the
// tags; tags make on-demand invalidation possible from a CMS publish hook.
const fetchCachedArticle = (slug: string) =>
  unstable_cache(fetchPublishedArticle, [ARTICLE_CACHE_TAG, slug], {
    revalidate: ARTICLE_REVALIDATE_SECONDS,
    tags: [ARTICLE_CACHE_TAG, articleCacheTag(slug)],
  })(slug)

// `cache` dedupes within a single request: `generateMetadata` and the page both
// ask for the same article, and the API route may ask again.
export const fetchArticle = cache(fetchCachedArticle)
