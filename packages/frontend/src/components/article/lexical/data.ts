import type { ArticlePhoto } from '@/types/article-detail'

export function articleImageUrl(photo?: ArticlePhoto): string | undefined {
  return articleMediaUrl(photo?.imageFile?.url)
}

export function articleMediaUrl(value?: string): string | undefined {
  const url = safeContentUrl(value)
  if (!url) return undefined
  if (/^https?:\/\//i.test(url)) return url
  // Media accepts root-relative CMS paths, not link-only schemes or anchors.
  if (!url.startsWith('/')) return undefined
  const host = process.env.NEXT_PUBLIC_IMAGE_HOST
  return host
    ? safeContentUrl(`${host.replace(/\/$/, '')}/${url.replace(/^\//, '')}`)
    : url
}

const articleDateFormatter = new Intl.DateTimeFormat('en', {
  timeZone: 'Asia/Taipei',
  calendar: 'gregory',
  numberingSystem: 'latn',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

export function articleDate(value?: string): string {
  if (!value || Number.isNaN(Date.parse(value))) return ''
  // Locale punctuation/order can differ between the server and browser ICU data.
  const parts = articleDateFormatter.formatToParts(new Date(value))
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? ''
  return `${part('year')}/${part('month')}/${part('day')}`
}

export function safeContentUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const url = value.trim()
  // biome-ignore lint/suspicious/noControlCharactersInRegex: Reject control characters in CMS URLs.
  const hasControlChar = /[\u0000-\u001f\u007f]/.test(url)
  if (/^(https?:\/\/|mailto:|tel:|#|\/(?![/\\]))/i.test(url) && !hasControlChar)
    return url
  return undefined
}
