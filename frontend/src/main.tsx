import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'
import App from './App.tsx'
import { StarRefsProvider } from './rendering.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StarRefsProvider>
    <App />
    </StarRefsProvider>
  </StrictMode>,
)
