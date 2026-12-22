'use client'
import { useState, useContext, useEffect } from 'react'
import { usePathname } from 'next/navigation'
// @twreporter
import Header from '@twreporter/react-typescript-components/lib/header'
// contexts
import { BaseContext } from '@/contexts'
import type { ArticleTheme } from '@/components/article/theme'

const UniversalHeader = ({
  theme = 'normal',
}: {
  theme?: ArticleTheme | 'transparent'
}) => {
  const { releaseBranch } = useContext(BaseContext)
  const pathname = usePathname()
  const [referrer, setReferrer] = useState('')
  useEffect(() => {
    setReferrer(document.referrer)
  }, [])
  const [isHamburgerMenuOpen, setIsHamburgerMenuOpen] = useState(false)
  const toggleHamburger = () => {
    setIsHamburgerMenuOpen((v) => !v)
  }
  const closeHamburgerMenu = () => {
    setIsHamburgerMenuOpen(false)
  }
  const hamburgerContext = {
    isHamburgerMenuOpen,
    toggleHamburger,
    closeHamburgerMenu,
  }
  return (
    <Header
      hamburgerContext={hamburgerContext}
      releaseBranch={releaseBranch}
      theme={theme}
      isLinkExternal={false}
      pathname={pathname}
      referrerPath={referrer}
    />
  )
}
export default UniversalHeader
