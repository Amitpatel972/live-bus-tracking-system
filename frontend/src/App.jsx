import { BrowserRouter, Routes, Route } from "react-router-dom"
import { Toaster } from "react-hot-toast"

import AdminPage from "./pages/AdminPage"
import StopPage from "./pages/StopPage"
import UserPage from "./pages/UserPage"

export default function App() {
  return (
    <BrowserRouter>

      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: "#1e293b",
            color: "#fff",
            borderRadius: "10px"
          }
        }}
      />

      <Routes>
        <Route path="/" element={<AdminPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/user" element={<UserPage />} />
        <Route path="/stop/:id" element={<StopPage />} />

        {/* fallback (important) */}
        <Route path="*" element={<div style={{color:"white"}}>Page Not Found</div>} />
      </Routes>

    </BrowserRouter>
  )
}