import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import SplashReady from './components/SplashReady.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SplashReady />
  </StrictMode>,
)
