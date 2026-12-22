'use client'
import { INTERNAL_ROUTES } from '@/constants/routes'
import clsx from 'clsx'
import { usePathname } from 'next/navigation'

export default function MainContent({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const isHome = pathname === '/'
  const isArticle = pathname.startsWith(`${INTERNAL_ROUTES.article}/`)

  return (
    <main
      className={clsx(
        'w-full h-full justify-center',
        !isHome && !isArticle && 'pt-[24px] tablet:pt-[32px] desktop:pt-[64px]',
        'bg-gray-100'
      )}
    >
      {children}
    </main>
  )
}
