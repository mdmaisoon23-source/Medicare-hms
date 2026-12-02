from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.models.hospital import Hospital
from app.services.appointment import (
    create_appointment,
    get_appointment,
    get_appointments,
    update_appointment,
    soft_delete_appointment,
)
from app.schemas.appointment import AppointmentCreate, AppointmentOut, AppointmentUpdate

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/", response_model=AppointmentOut)
def create_appointment_endpoint(appointment_in: AppointmentCreate, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")

    try:
        appointment = create_appointment(db, hospital.id, appointment_in)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return appointment


@router.get("/", response_model=dict)
def list_appointments(
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 50,
    doctor_id: str | None = None,
    status: str | None = None,
    appointment_date: str | None = None,
):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    appointments, total = get_appointments(
        db, hospital.id, skip=skip, limit=limit,
        doctor_id=doctor_id, status=status, appointment_date=appointment_date,
    )
    return {"appointments": appointments, "total": total, "skip": skip, "limit": limit}


@router.get("/{appointment_id}", response_model=AppointmentOut)
def get_appointment_endpoint(appointment_id: str, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    appointment = get_appointment(db, appointment_id, hospital.id)
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return appointment


@router.patch("/{appointment_id}", response_model=AppointmentOut)
def update_appointment_endpoint(appointment_id: str, appointment_in: AppointmentUpdate, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    appointment = update_appointment(db, appointment_id, hospital.id, appointment_in)
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return appointment


@router.delete("/{appointment_id}")
def delete_appointment_endpoint(appointment_id: str, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    success = soft_delete_appointment(db, appointment_id, hospital.id)
    if not success:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return {"message": "Appointment soft-deleted"}
