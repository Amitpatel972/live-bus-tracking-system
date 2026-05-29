import { useParams } from "react-router-dom"
import { useEffect, useState } from "react"
import api from "../api"
import toast from "react-hot-toast"

import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet"
import L from "leaflet"

// Fix leaflet icons
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
})

const busIcon = L.divIcon({
  html: "🚌",
  className: "",
  iconSize: [30, 30],
})

export default function StopPage() {
  const { id } = useParams()

  const [stop, setStop] = useState(null)
  const [route, setRoute] = useState(null)
  const [buses, setBuses] = useState([])
  const [availability, setAvailability] = useState({})
  const [notified, setNotified] = useState({})
  const [booked, setBooked] = useState({})

  useEffect(() => {
    loadData()
    const interval = setInterval(loadLive, 4000)
    return () => clearInterval(interval)
  }, [id])

  const loadData = async () => {
    try {
      const stopRes = await api.get(`/stops/${id}`)
      setStop(stopRes.data)

      const routeRes = await api.get(`/routes/${stopRes.data.route_id}`)
      setRoute(routeRes.data)

      loadLive()
    } catch (err) {
      console.error(err)
    }
  }

  // 🔥 load seat availability
  const loadAvailability = async (bus_id) => {
    try {
      const res = await api.get(`/buses/availability/${bus_id}`)

      setAvailability(prev => ({
        ...prev,
        [bus_id]: res.data
      }))
    } catch (err) {
      console.error(err)
    }
  }

  // 🔥 load live buses
  const loadLive = async () => {
    try {
      const res = await api.get("/locations/live")
      const liveBuses = res.data.buses || []

      setBuses(liveBuses)

      // 👉 load seat availability for each bus
      liveBuses.forEach(bus => {
        loadAvailability(bus.bus_id)
      })

    } catch (err) {
      console.error(err)
    }
  }

  // distance
  const getDistance = (a, b, c, d) => {
    if (!a || !b || !c || !d) return 0

    const R = 6371
    const dLat = (c - a) * Math.PI / 180
    const dLon = (d - b) * Math.PI / 180

    const x =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(a * Math.PI / 180) *
      Math.cos(c * Math.PI / 180) *
      Math.sin(dLon / 2) ** 2

    return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x))
  }

  const getETA = d => Math.max(0, Math.round((d / 30) * 60))

  // 🔔 notification
  useEffect(() => {
    if (!stop) return

    buses.forEach(bus => {
      const d = getDistance(stop.lat, stop.lng, bus.lat, bus.lng)
      const eta = getETA(d)

      if (eta <= 2 && !notified[bus.bus_id]) {
        toast(`🚌 Bus ${bus.bus_id} arriving in ${eta} min`, {
          icon: "🚨",
        })

        setNotified(prev => ({ ...prev, [bus.bus_id]: true }))
      }
    })
  }, [buses, stop])

  // 🎟 booking
  const handleBooking = async (bus_id) => {
    try {
      await api.post("/reservations", {
        stop_id: id,
        bus_id
      })

      toast.success("🎟 Seat Reserved!")

      setBooked(prev => ({ ...prev, [bus_id]: true })

      )

      // 🔥 refresh seat count
      loadAvailability(bus_id)

    } catch (err) {
      toast.error("❌ Booking failed")
    }
  }

  if (!stop) return <div style={{ color: "white" }}>Loading...</div>

  return (
    <div style={{ background: "#0f172a", color: "white" }}>

      <div style={{ padding: "20px" }}>
        <h1>🚌 {stop.name}</h1>
        <h3>Nearby Buses</h3>

        {buses.length === 0 && <p>No buses found</p>}

        {buses.map(bus => {
          const d = getDistance(stop.lat, stop.lng, bus.lat, bus.lng)
          const eta = getETA(d)

          const seat = availability[bus.bus_id]

          return (
            <div
              key={bus.bus_id}
              style={{
                margin: "10px 0",
                padding: "12px",
                background: "#1e293b",
                borderRadius: "10px"
              }}
            >
              🚌 Bus {bus.bus_id} <br />

              💺 Seats: {seat?.available ?? "..."} / {seat?.total ?? "..."} <br />

              📏 {d.toFixed(2)} km <br />
              ⏱ ETA: {eta} min

              <br />

              <button
                onClick={() => handleBooking(bus.bus_id)}
                disabled={
                  booked[bus.bus_id] ||
                  seat?.available === 0
                }
                style={{
                  marginTop: "8px",
                  background:
                    seat?.available === 0
                      ? "#ef4444"
                      : booked[bus.bus_id]
                      ? "#16a34a"
                      : "#f97316",
                  padding: "6px 12px",
                  borderRadius: "6px",
                  border: "none"
                }}
              >
                {seat?.available === 0
                  ? "❌ Full"
                  : booked[bus.bus_id]
                  ? "✅ Booked"
                  : "🎟 Book Seat"}
              </button>
            </div>
          )
        })}
      </div>

      <div style={{ height: "80vh", width: "100%" }}>
        <MapContainer
          center={[stop.lat, stop.lng]}
          zoom={14}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

          <Marker position={[stop.lat, stop.lng]}>
            <Popup>🚏 {stop.name}</Popup>
          </Marker>

          {route?.stops && (
            <Polyline
              positions={route.stops.map(s => [s.lat, s.lng])}
              pathOptions={{ color: "orange", weight: 4 }}
            />
          )}

          {buses.map(bus => (
            <Marker
              key={bus.bus_id}
              position={[bus.lat, bus.lng]}
              icon={busIcon}
            >
              <Popup>🚌 Bus {bus.bus_id}</Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  )
}