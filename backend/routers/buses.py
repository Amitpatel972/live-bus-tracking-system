from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from database import get_db
from models import Bus, Reservation
from pydantic import BaseModel
from typing import Optional, List

router = APIRouter()

# =========================
# MODELS
# =========================

class BusCreate(BaseModel):
    license_plate: str
    capacity: int = 40
    route_id: Optional[str] = None


class BusUpdate(BaseModel):
    license_plate: Optional[str] = None
    capacity: Optional[int] = None
    status: Optional[str] = None
    route_id: Optional[str] = None


class BusOut(BaseModel):
    id: str
    license_plate: str
    capacity: int
    status: str
    route_id: Optional[str] = None

    class Config:
        from_attributes = True


# =========================
# GET ALL BUSES
# =========================

@router.get("/", response_model=List[BusOut])
async def list_buses(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Bus))
    return result.scalars().all()


# =========================
# CREATE BUS
# =========================

@router.post("/", response_model=BusOut)
async def create_bus(data: BusCreate, db: AsyncSession = Depends(get_db)):
    bus = Bus(**data.model_dump())
    db.add(bus)
    await db.commit()
    await db.refresh(bus)
    return bus


# =========================
# GET SINGLE BUS
# =========================

@router.get("/{bus_id}", response_model=BusOut)
async def get_bus(bus_id: str, db: AsyncSession = Depends(get_db)):
    bus = await db.get(Bus, bus_id)
    if not bus:
        raise HTTPException(404, "Bus not found")
    return bus


# =========================
# UPDATE BUS
# =========================

@router.put("/{bus_id}", response_model=BusOut)
async def update_bus(bus_id: str, data: BusUpdate, db: AsyncSession = Depends(get_db)):
    bus = await db.get(Bus, bus_id)

    if not bus:
        raise HTTPException(404, "Bus not found")

    for k, v in data.model_dump(exclude_none=True).items():
        setattr(bus, k, v)

    await db.commit()
    await db.refresh(bus)
    return bus


# =========================
# ✅ FIXED DELETE BUS (IMPORTANT 🔥)
# =========================

@router.delete("/{bus_id}")
async def delete_bus(bus_id: str, db: AsyncSession = Depends(get_db)):
    bus = await db.get(Bus, bus_id)

    if not bus:
        raise HTTPException(404, "Bus not found")

    # 🔥 Step 1: delete related reservations
    await db.execute(
        delete(Reservation).where(Reservation.bus_id == bus_id)
    )

    # 🔥 Step 2: unlink driver (if exists)
    if hasattr(bus, "driver") and bus.driver:
        bus.driver.bus_id = None

    # 🔥 Step 3: delete bus
    await db.delete(bus)
    await db.commit()

    return {"message": "Bus deleted successfully"}


# =========================
# 🎯 SEAT AVAILABILITY
# =========================

@router.get("/availability/{bus_id}")
async def get_bus_availability(bus_id: str, db: AsyncSession = Depends(get_db)):
    bus = await db.get(Bus, bus_id)

    if not bus:
        raise HTTPException(404, "Bus not found")

    total = getattr(bus, "total_seats", bus.capacity)
    booked = getattr(bus, "booked_seats", 0)

    return {
        "bus_id": bus_id,
        "total_seats": total,
        "booked_seats": booked,
        "available_seats": total - booked
    }


# =========================
# 🎟 BOOK SEAT (SAFE)
# =========================

@router.post("/book/{bus_id}")
async def book_seat(bus_id: str, db: AsyncSession = Depends(get_db)):
    bus = await db.get(Bus, bus_id)

    if not bus:
        raise HTTPException(404, "Bus not found")

    total = getattr(bus, "total_seats", bus.capacity)
    booked = getattr(bus, "booked_seats", 0)

    if booked >= total:
        raise HTTPException(400, "Bus Full ❌")

    # 🔥 increment safely
    bus.booked_seats = booked + 1

    await db.commit()

    return {
        "message": "Seat booked ✅",
        "remaining": total - bus.booked_seats
    }