# BusTrack India — Complete Setup & Run Guide

## The Problem You Had
`ECONNREFUSED` = **the backend (FastAPI) was not running** when the frontend tried to call it.
You need **two terminals open at the same time** — one for the backend, one for the frontend.

---

## Step-by-Step Fix

### Prerequisites (install once)
- **Python 3.11+** → https://www.python.org/downloads/ ← ✅ check "Add Python to PATH"
- **Node.js 18+ LTS** → https://nodejs.org/

Verify:
```
python --version   → Python 3.11.x
node --version     → v18.x or higher
```

---

### 1. Setup (run ONCE)

Open two Command Prompt windows inside `C:\mcp-play\bus-platform\`:

**Window 1 — Setup backend:**
```
setup-backend.bat
```

**Window 2 — Setup frontend:**
```
setup-frontend.bat
```

---

### 2. Every time you want to run the app

You need **TWO terminals open simultaneously**:

**Terminal 1 — Start backend FIRST:**
```
start-backend.bat
```
Wait until you see:
```
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete.
```

**Terminal 2 — Start frontend:**
```
start-frontend.bat
```
Then open: **http://localhost:5173**

---

### 3. Seed demo data (Delhi route)

1. Go to http://localhost:5173/admin
2. Click **🌱 Seed Delhi Demo Data**
3. Creates: Route DL-1 (Connaught Place → India Gate), 5 stops, 1 bus, 1 driver

---

### 4. Test the full flow

| Step | What to do |
|------|-----------|
| See live map | http://localhost:5173 |
| Simulate a moving bus | http://localhost:5173/driver → select bus → 🎮 Simulator → Start Shift |
| Watch the bus move | Refresh passenger map — orange bus icon moves along route |
| Test QR reservation | Admin → QR Codes → generate → open the URL → Reserve a Seat |
| Check API | http://localhost:8000/docs |

---

## Map & Routing

- **Map tiles**: OpenStreetMap (free, no API key, works anywhere in India)
- **ETA calculation**: OSRM public API (free, no key, uses real road distances)
  - URL: `http://router.project-osrm.org/route/v1/driving/{lng},{lat};{lng},{lat}`
  - Works for all Indian cities
- **WebSockets**: Built-in FastAPI, no external service needed

---

## File Structure

```
C:\mcp-play\bus-platform\
├── setup-backend.bat      ← run once (installs Python packages)
├── setup-frontend.bat     ← run once (installs npm packages)
├── start-backend.bat      ← run every time (starts FastAPI on :8000)
├── start-frontend.bat     ← run every time (starts React on :5173)
│
├── backend\
│   ├── main.py            ← FastAPI app + WebSocket
│   ├── models.py          ← DB tables
│   ├── database.py        ← SQLite config
│   ├── ws_manager.py      ← WebSocket rooms
│   ├── .env               ← environment config
│   ├── requirements.txt
│   └── routers\
│       ├── admin.py       ← seed data (Delhi coords), stats
│       ├── buses.py
│       ├── drivers.py
│       ├── locations.py   ← GPS updates → WebSocket broadcast
│       ├── reservations.py
│       ├── routes.py
│       └── stops.py       ← ETA via OSRM
│
└── frontend\
    └── src\
        ├── App.jsx         ← Passenger map (India center)
        ├── api.js
        └── pages\
            ├── AdminPage.jsx
            ├── DriverPage.jsx  ← GPS simulator for Delhi route
            └── StopPage.jsx
```

---

## Troubleshooting

**Backend won't start — "module not found"**
```
cd C:\mcp-play\bus-platform\backend
venv\Scripts\activate
pip install -r requirements.txt
```

**Port 8000 already in use**
```
netstat -ano | findstr :8000
taskkill /PID <the-pid-number> /F
```

**Frontend says "Backend offline"**
→ The backend terminal must be running and show `Application startup complete`

**Map is blank / grey**
→ You need internet access for OpenStreetMap tiles

**ETA shows "Coming soon"**
→ No buses are active. Go to /driver, select a bus, start the simulator first.

**OSRM ETA not working**
→ The public OSRM server may be rate-limiting. ETA will show "Coming soon" but the app still works.
→ For production, self-host OSRM or use OpenRouteService (also free, needs signup).
