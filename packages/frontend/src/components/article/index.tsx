import clsx from 'clsx'
import {
  getArticleTheme,
  getArticleThemeStyle,
} from '@/components/article/theme'
import type { ArticleDetail } from '@/types/article-detail'
import { rwdGridContainerClass } from '@/styles/layout'
import {
  ARTICLE_ANCHOR_ID,
  ARTICLE_CONTENT_ANCHOR_ID,
} from '@/constants/anchor'
import { INTERNAL_ROUTES } from '@/constants/routes'
import Lexical, { contentNodes } from '@/components/article/lexical/rich-text'
import ArticleToolbar from '@/components/article/toolbar/aside-toolbar'
import TabBar from '@/components/article/toolbar/tab-bar'
import Hero from '@/components/article/hero'
import Followups, { FOLLOWUPS_HEADING } from '@/components/article/followups'
import RelatedArticles from '@/components/article/related-articles'
import SupportBox from '@/components/article/support-box'
import Copyright from '@/components/article/copyright'
import SidebarMetadata from '@/components/article/sidebar-metadata'
import TableOfContents from '@/components/article/table-of-contents'
import { articleHeadings } from '@/components/article/lexical/headings'
import { articleLayout as styles } from '@/components/article/layout-classes'

function ArticleDivider({
  className,
  brief = false,
}: {
  className?: string
  brief?: boolean
}) {
  return (
    <div
      aria-hidden="true"
      className={clsx(
        'block h-6 [mask-size:100%_100%] mask-center mask-no-repeat tablet:h-[27px]',
        brief
          ? 'bg-[var(--article-gold)] [mask-image:url(/images/article/brief-divider-mobile.svg)] tablet:[mask-image:url(/images/article/brief-divider.svg)]'
          : 'bg-[var(--article-divider)] [mask-image:url(/images/article/divider-mobile.svg)] tablet:[mask-image:url(/images/article/divider.svg)]',
        className
      )}
    />
  )
}

export default function ArticlePage({ article }: { article: ArticleDetail }) {
  const theme = getArticleTheme(article.theme)
  const topic = article.relatedTopics[0]
  const topicHref = topic
    ? `${INTERNAL_ROUTES.topics}/${encodeURIComponent(topic.slug)}`
    : undefined
  const hasBrief = contentNodes(article.brief).length > 0
  const followups = article.postFollowups ?? []
  const headings = [
    ...articleHeadings(contentNodes(article.content)),
    ...(followups.length ? [FOLLOWUPS_HEADING] : []),
  ]

  return (
    <article
      id={ARTICLE_ANCHOR_ID}
      data-article-theme={theme}
      style={getArticleThemeStyle(theme)}
      className={styles.page}
    >
      {headings.length > 0 && (
        <TableOfContents headings={headings} theme={theme} />
      )}
      <Hero article={article} />
      <div className={clsx(rwdGridContainerClass, styles.body)}>
        <aside className={styles.metadataTop} aria-label="文章資訊">
          <SidebarMetadata article={article} />
        </aside>
        <div
          className={clsx(
            styles.toolbarTrack,
            topicHref
              ? '[--article-toolbar-height:306px]'
              : '[--article-toolbar-height:260px]'
          )}
        >
          <div className={styles.stickyToolbar}>
            <ArticleToolbar title={article.title} topic={topicHref} />
          </div>
        </div>
        <div className={styles.reading}>
          {hasBrief && (
            <>
              <div className={styles.brief}>
                <Lexical value={article.brief} />
              </div>
              <ArticleDivider brief className={styles.divider} />
            </>
          )}
          <div className={styles.content} id={ARTICLE_CONTENT_ANCHOR_ID}>
            <div className={styles.prose}>
              <Lexical value={article.content} headingAnchors />
            </div>
            <Followups followups={followups} theme={theme} />
          </div>
        </div>
        <aside className={styles.metadataBottom} aria-label="文末文章資訊">
          <SidebarMetadata article={article} />
        </aside>
        <div className={styles.support}>
          <SupportBox />
        </div>
        <div className={styles.copyright}>
          <Copyright
            license={article.copyright}
            publishedDate={article.publishedDate}
            createdAt={article.createdAt}
          />
        </div>
        <ArticleDivider className={styles.endDivider} />
      </div>
      <RelatedArticles posts={article.relatedPosts} theme={theme} />
      <TabBar
        title={article.title}
        topic={topicHref}
        hasRelatedArticles={article.relatedPosts.length > 0}
        theme={theme}
      />
    </article>
  )
}
