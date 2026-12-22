import Header from '@/components/header'
import MainContent from '@/components/main-content'

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Header />
      <MainContent>{children}</MainContent>
    </>
  )
}
