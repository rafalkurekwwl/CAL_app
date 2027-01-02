import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './tokens.css'
import './app.css'
import App from './App'
import { Start } from './Start'
import { HUB } from './zrodlo'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {HUB ? <Start /> : <App />}
  </StrictMode>,
)
