import { useState } from "react"
import { useNavigate } from "react-router-dom"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const navigate = useNavigate()

  const handleLogin = () => {
    if (!email) return alert("Enter email")

    // simple local login
    localStorage.setItem("user", email)

    navigate("/user")
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
      <div className="bg-slate-800 p-6 rounded-xl w-80">
        <h2 className="text-xl font-bold mb-4">🔐 Login</h2>

        <input
          placeholder="Enter Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-2 mb-4 rounded bg-slate-700"
        />

        <button
          onClick={handleLogin}
          className="w-full bg-orange-500 py-2 rounded"
        >
          Login
        </button>
      </div>
    </div>
  )
}