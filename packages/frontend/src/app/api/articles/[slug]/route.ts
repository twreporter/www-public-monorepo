import { NextResponse } from 'next/server'
import { fetchArticle } from '@/fetchers/server/article'
import { ARTICLE_REVALIDATE_SECONDS } from '@/constants/cache'

// This GET endpoint exposes only published article data, unlike the GraphQL proxy.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  try {
    const article = await fetchArticle(slug)
    if (!article)
      return NextResponse.json(
        { error: 'Article not found' },
        { status: 404, headers: { 'Cache-Control': 'no-store' } }
      )
    return NextResponse.json(article, {
      headers: {
        'Cache-Control': `private, max-age=${ARTICLE_REVALIDATE_SECONDS}`,
      },
    })
  } catch {
    return NextResponse.json(
      { error: 'Unable to load article' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } }
    )
  }
}
