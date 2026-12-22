import { FACEBOOK_APP_ID } from '@/constants/site'

export const SHARE_SERVICES = {
  facebook: 'facebook',
  twitter: 'twitter',
  line: 'line',
} as const

export type ShareService = (typeof SHARE_SERVICES)[keyof typeof SHARE_SERVICES]

type ShareTarget = {
  /** Absolute URL of the page being shared. */
  url: string
  /** Used by services that prefill a message; ignored by the others. */
  title?: string
}

/** Builds the share URL for one social service, for any page of the site. */
export function buildShareUrl(
  service: ShareService,
  { url, title }: ShareTarget
): string {
  switch (service) {
    case SHARE_SERVICES.facebook:
      return `https://www.facebook.com/dialog/feed?${new URLSearchParams({ display: 'page', app_id: FACEBOOK_APP_ID, link: url, redirect_uri: 'https://www.facebook.com/' })}`
    case SHARE_SERVICES.twitter:
      return `https://x.com/intent/tweet?${new URLSearchParams({ url, text: title ? `${title} #報導者` : '#報導者' })}`
    case SHARE_SERVICES.line:
      return `https://social-plugins.line.me/lineit/share?${new URLSearchParams({ url })}`
  }
}
