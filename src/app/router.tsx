import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { CatalogHomePage } from '@/features/catalog/pages/CatalogHomePage'
import { EventDetailsPage } from '@/features/catalog/pages/EventDetailsPage'
import { MainLayout } from '@/shared/layouts/MainLayout'

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<CatalogHomePage />} />
          <Route path="events/:eventId" element={<EventDetailsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
