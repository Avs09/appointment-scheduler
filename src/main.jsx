import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import '@fontsource-variable/figtree/index.css'
import WeekPage from './pages/WeekPage.jsx'
import './styles.css'
import { toISODate } from './utils/dates.js'

const todayPath = `/week/${toISODate(new Date())}`

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/week/:date" element={<WeekPage />} />
        <Route path="*" element={<Navigate to={todayPath} replace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
