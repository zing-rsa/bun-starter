import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import UsersPage from './pages/UsersPage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <UsersPage />
  </StrictMode>
)
