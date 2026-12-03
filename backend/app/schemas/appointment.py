from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime


class AppointmentCreate(BaseModel):
    patient_id: str
    doctor_id: str
    appointment_date: date
    appointment_type: str = "booked"
    reason: Optional[str] = None


class AppointmentOut(BaseModel):
    id: str
    hospital_id: str
    patient_id: str
    doctor_id: str
    slot_id: Optional[str] = None
    visit_id: Optional[str] = None
    appointment_date: date
    appointment_type: str
    status: str
    token_number: Optional[int] = None
    reason: Optional[str] = None
    created_by: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class AppointmentUpdate(BaseModel):
    status: Optional[str] = None
    token_number: Optional[int] = None
    reason: Optional[str] = None
    appointment_date: Optional[date] = None
