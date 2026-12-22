import clsx from 'clsx'
import type { ArticleDetail } from '@/types/article-detail'
import ImageWithSkeleton from '@/components/image-with-skeleton'

const imageSizes = {
  small:
    '(min-width: 1440px) 842.67px, (min-width: 1024px) calc((100vw - 112px) * 2 / 3), (min-width: 768px) calc((100vw - 68.8px) * 5 / 6), 100vw',
  medium:
    '(min-width: 1440px) 1061.33px, (min-width: 1024px) calc((100vw - 102.4px) * 5 / 6), (min-width: 768px) calc(100vw - 64px), 100vw',
  large:
    '(min-width: 1440px) 1280px, (min-width: 1024px) calc(100vw - 96px), 100vw',
  full: '100vw',
}

export default function HeroImage({
  src,
  alt,
  size = 'medium',
}: {
  src: string
  alt: string
  size?: ArticleDetail['heroSize']
}) {
  return (
    <div
      className={clsx(
        'relative w-full overflow-hidden bg-[var(--article-placeholder)]',
        size === 'full' ? 'h-full' : 'aspect-[3/2]'
      )}
    >
      <ImageWithSkeleton
        src={src}
        alt={alt}
        width={1600}
        height={1067}
        priority
        fetchPriority="high"
        sizes={imageSizes[size]}
        className="absolute inset-0 h-full w-full object-cover"
      />
    </div>
  )
}
