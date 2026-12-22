import { HeroType } from '@/enums/article'
import type { ArticleDetail } from '@/types/article-detail'
import { articleImageUrl } from '@/components/article/lexical/data'

export function isFullscreenHero(
  article: Pick<ArticleDetail, 'heroType' | 'heroSize' | 'heroImage'>
): boolean {
  return (
    article.heroType !== HeroType.EMBEDDED &&
    article.heroSize === 'full' &&
    Boolean(articleImageUrl(article.heroImage))
  )
}
