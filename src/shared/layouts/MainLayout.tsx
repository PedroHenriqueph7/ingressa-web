import { Outlet, useMatch } from 'react-router-dom'
import { Footer } from '@/shared/components/Footer'
import { MobileDetailsHeader } from '@/shared/components/MobileDetailsHeader'
import { Navbar } from '@/shared/components/Navbar'

export function MainLayout() {
  const isDetailsPage = useMatch('/events/:eventId') !== null

  return (
    <div className={`app-shell${isDetailsPage ? ' app-shell--details' : ''}`}>
      <Navbar />
      {isDetailsPage && <MobileDetailsHeader />}
      <main className="app-content">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
