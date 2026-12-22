'use client'

import Header from '@/components/header'
import MainContent from '@/components/main-content'
import ArticleError from './[slug]/error'

export default function ArticleLayoutError({ reset }: { reset: () => void }) {
  return (
    <>
      <Header />
      <MainContent>
        <ArticleError reset={reset} />
      </MainContent>
    </>
  )
}
