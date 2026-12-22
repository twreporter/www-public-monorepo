import Header from '@/components/header'
import MainContent from '@/components/main-content'
import { fetchArticle } from '@/fetchers/server/article'
import { getArticleTheme } from '@/components/article/theme'
import { isFullscreenHero } from '@/components/article/hero/fullscreen'

export default async function ArticleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const article = await fetchArticle(slug)
  const theme =
    article && isFullscreenHero(article)
      ? 'transparent'
      : getArticleTheme(article?.theme)
  return (
    <>
      <Header theme={theme} />
      <MainContent>{children}</MainContent>
    </>
  )
}
