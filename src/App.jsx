import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom'
import { HomePage } from './pages/HomePage'
import { BuyerPage } from './pages/BuyerPage'
import { MerchantPage } from './pages/MerchantPage'
import { QueueDisplayPage } from './pages/QueueDisplayPage'
import { ChangelogPage } from './pages/ChangelogPage'
import './App.css'

function App() {
  const [locale, setLocale] = useState(() => localStorage.getItem('streetfood_locale') || 'id')

  useEffect(() => {
    localStorage.setItem('streetfood_locale', locale)
  }, [locale])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/buyer" replace />} />
        <Route path="/home" element={<HomePage locale={locale} />} />
        <Route path="/buyer" element={<BuyerPage locale={locale} setLocale={setLocale} />} />
        <Route path="/merchant" element={<MerchantPage locale={locale} setLocale={setLocale} />} />
        <Route path="/display" element={<QueueDisplayPage locale={locale} setLocale={setLocale} />} />
        <Route path="/changelog" element={<ChangelogPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
