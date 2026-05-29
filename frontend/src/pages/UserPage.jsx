import { useNavigate } from "react-router-dom"
import { useState, useEffect } from "react"
import { QRCodeCanvas } from "qrcode.react"
import jsPDF from "jspdf"

export default function UserPage() {
  const navigate = useNavigate()
  const user = localStorage.getItem("user")

  const [bookings, setBookings] = useState([])
  const [routes, setRoutes] = useState([])
  const [buses, setBuses] = useState([])
  const [selectedBus, setSelectedBus] = useState("")
  const [selectedSeat, setSelectedSeat] = useState(null)
  const [dark, setDark] = useState(true)
  const [payments, setPayments] = useState([])

  const handleLogout = () => {
    if (!confirm("Logout?")) return
    localStorage.removeItem("user")
    navigate("/login")
  }

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await fetch("http://127.0.0.1:8000/api/buses/")
        const data = await res.json()

        const busNumbers = data.map(b => b.license_plate)

        setBuses(busNumbers)
        setSelectedBus(busNumbers[0])
        localStorage.setItem("buses", JSON.stringify(busNumbers))
      } catch {
        const saved = JSON.parse(localStorage.getItem("buses")) || ["DL-1PC-0001"]
        setBuses(saved)
        setSelectedBus(saved[0])
      }

      setBookings(JSON.parse(localStorage.getItem("bookings")) || [])
      setRoutes(JSON.parse(localStorage.getItem("routes")) || [])
      setPayments(JSON.parse(localStorage.getItem("payments")) || [])
    }

    loadData()
  }, [])

  // 💳 PAYMENT
  const handlePayment = () => {
    if (!selectedSeat) {
      alert("⚠ Select seat first")
      return false
    }

    const payment = {
      id: Date.now(),
      bus: selectedBus,
      seat: selectedSeat,
      amount: 50,
      time: new Date().toLocaleString()
    }

    const old = JSON.parse(localStorage.getItem("payments")) || []
    const updated = [...old, payment]

    localStorage.setItem("payments", JSON.stringify(updated))
    setPayments(updated)

    alert("💳 Payment Successful")
    return true
  }

  // 🎟️ BOOK
  const handleBooking = () => {
    const paid = handlePayment()
    if (!paid) return

    const name = prompt("Enter your name")
    if (!name) return

    const old = JSON.parse(localStorage.getItem("bookings")) || []

    const alreadyBooked = old.find(
      b => b.seat_number === selectedSeat && b.bus_id === selectedBus
    )

    if (alreadyBooked) {
      alert("❌ Seat already booked")
      return
    }

    const newBooking = {
      id: Date.now(),
      bus_id: selectedBus,
      passenger_name: name,
      seat_number: selectedSeat
    }

    const updated = [...old, newBooking]
    localStorage.setItem("bookings", JSON.stringify(updated))
    setBookings(updated)
    setSelectedSeat(null)

    alert("✅ Ticket Booked Successfully")
  }

  // 🧹 CLEAR BOOKINGS
  const clearBookings = () => {
    if (!confirm("Clear all bookings?")) return
    localStorage.removeItem("bookings")
    setBookings([])
  }

  // 🧹 CLEAR PAYMENTS
  const clearPayments = () => {
    if (!confirm("Clear payment history?")) return
    localStorage.removeItem("payments")
    setPayments([])
  }

  const handleEmergency = () => {
    const alertData = {
      id: Date.now(),
      user,
      bus: selectedBus,
      time: new Date().toLocaleString()
    }

    const old = JSON.parse(localStorage.getItem("emergency")) || []
    const updated = [...old, alertData]

    localStorage.setItem("emergency", JSON.stringify(updated))
    alert("🚨 Emergency Alert Sent!")
  }

  const handleCall = () => {
    window.location.href = "tel:112"
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <button onClick={() => navigate("/login")} className="bg-orange-500 px-4 py-2 rounded">
          Go to Login
        </button>
      </div>
    )
  }

  return (
    <div className={`min-h-screen p-6 ${dark ? "bg-slate-900 text-white" : "bg-gray-100 text-black"}`}>

      {/* HEADER */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold">👤 Welcome {user}</h1>

        <div className="flex gap-2">
          <button onClick={() => setDark(!dark)} className="bg-gray-600 px-3 py-2 rounded">
            {dark ? "☀ Light" : "🌙 Dark"}
          </button>

          <button onClick={handleLogout} className="bg-red-600 px-4 py-2 rounded">
            🚪 Logout
          </button>
        </div>
      </div>

      {/* BUS SELECT */}
      <select
        value={selectedBus}
        onChange={(e) => setSelectedBus(e.target.value)}
        className="bg-slate-800 px-3 py-2 rounded mb-4"
      >
        {buses.map(bus => (
          <option key={bus}>{bus}</option>
        ))}
      </select>

      {/* SEATS */}
      <div className="grid grid-cols-8 gap-2 mb-4">
        {Array.from({ length: 40 }, (_, i) => {
          const seat = i + 1
          const booked = bookings.some(
            b => b.bus_id === selectedBus && b.seat_number === seat
          )

          return (
            <div
              key={seat}
              onClick={() => !booked && setSelectedSeat(seat)}
              className={`text-xs p-2 rounded text-center cursor-pointer ${
                booked
                  ? "bg-red-500"
                  : selectedSeat === seat
                  ? "bg-yellow-400 text-black"
                  : "bg-green-500"
              }`}
            >
              {seat}
            </div>
          )
        })}
      </div>

      {/* BUTTONS */}
      <div className="flex gap-3 mb-6">
        <button onClick={() => navigate("/")} className="bg-orange-500 px-4 py-2 rounded">
          🚍 Track
        </button>

        <button onClick={handleBooking} className="bg-green-500 px-4 py-2 rounded">
          💳 Pay & Book
        </button>
      </div>

      {/* UPI */}
      <div className="bg-slate-800 p-4 rounded mb-4">
        <h2>📲 UPI Payment</h2>
        <QRCodeCanvas value="upi://pay?pa=demo@upi&pn=BusTrack&am=50" />
      </div>

      {/* PAYMENT HISTORY */}
      <div className="bg-slate-800 p-4 rounded mb-4">
        <div className="flex justify-between mb-3">
          <h2>💳 Payment History</h2>
          <button onClick={clearPayments} className="bg-red-500 px-2 py-1 text-xs rounded">Clear</button>
        </div>

        {payments.map(p => (
          <div key={p.id} className="bg-slate-700 p-2 mb-2 rounded text-sm">
            ₹{p.amount} | {p.bus} | Seat {p.seat}
            <br />
            <span className="text-xs text-slate-400">{p.time}</span>
          </div>
        ))}
      </div>

      {/* BOOKINGS */}
      <div className="bg-slate-800 p-4 rounded">
        <div className="flex justify-between mb-3">
          <h2>🎟️ My Bookings</h2>
          <button onClick={clearBookings} className="bg-red-500 px-2 py-1 text-xs rounded">Clear</button>
        </div>

        {bookings.map(b => (
          <div key={b.id} className="bg-slate-700 p-3 rounded mb-3">
            🚌 {b.bus_id} | {b.passenger_name} | Seat {b.seat_number}
          </div>
        ))}
      </div>

      {/* EMERGENCY */}
      <div className="mt-6 flex gap-3">
        <button onClick={handleEmergency} className="bg-red-500 px-4 py-2 rounded">
          🚨 Emergency
        </button>

        <button onClick={handleCall} className="bg-yellow-500 px-4 py-2 rounded">
          📞 Call 112
        </button>
      </div>

    </div>
  )
}