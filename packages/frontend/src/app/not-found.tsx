import Header from '@/components/header'
import MainContent from '@/components/main-content'
import ArticleNotFound from './a/[slug]/not-found'

export default function NotFound() {
  return (
    <>
      <Header />
      <MainContent>
        <ArticleNotFound />
      </MainContent>
    </>
  )
}
