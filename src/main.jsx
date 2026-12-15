
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import ApologyPage from './page/ApologyPage'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ApologyPage />
  </StrictMode>,
)
