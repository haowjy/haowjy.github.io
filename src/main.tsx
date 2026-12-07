import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { RouterProvider, createBrowserRouter } from 'react-router'
import { appRoutes } from '@/router/routes'
import './styles/global.css'
import './styles/prose.css'

const router = createBrowserRouter(appRoutes)

const app = (
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
)

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Unable to find root element for app mount.')
}

if (rootElement.hasChildNodes()) {
  hydrateRoot(rootElement, app)
} else {
  createRoot(rootElement).render(app)
}
