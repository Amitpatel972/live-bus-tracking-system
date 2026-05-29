import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import LoginPage from "./pages/LoginPage"
import TrackPage from './pages/TrackPage'
import AdminPage from './pages/AdminPage'
import DriverPage from './pages/DriverPage'
import StopPage from './pages/StopPage'
import UserPage from './pages/UserPage'   // ✅ ADD THIS
import "leaflet/dist/leaflet.css"
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/"       element={<TrackPage />} />
      <Route path="/admin"  element={<AdminPage />} />
      <Route path="/driver" element={<DriverPage />} />
      <Route path="/stop/:id" element={<StopPage />} />
      <Route path="/login" element={<LoginPage />} />
      {/* ✅ USER ROUTE */}
      <Route path="/user" element={<UserPage />} />

    </Routes>
  </BrowserRouter>
)