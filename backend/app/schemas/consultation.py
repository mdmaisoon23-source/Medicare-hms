from pydantic import BaseModel
from typing import Optional
from datetime import datetime, date


class ConsultationCreate(BaseModel):
    patient_id: str
    visit_id: Optional[str] = None
    doctor_id: str
    consultation_date: Optional[datetime] = None
    vitals: Optional[str] = None
    symptoms: Optional[str] = None
    diagnosis: Optional[str] = None
    notes: Optional[str] = None
    follow_up_date: Optional[date] = None


class ConsultationOut(BaseModel):
    id: str
    hospital_id: str
    patient_id: str
    visit_id: Optional[str] = None
    doctor_id: str
    consultation_date: Optional[datetime] = None
    vitals: Optional[str] = None
    symptoms: Optional[str] = None
    diagnosis: Optional[str] = None
    notes: Optional[str] = None
    follow_up_date: Optional[date] = None
    next_appointment_id: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class ConsultationUpdate(BaseModel):
    vitals: Optional[str] = None
    symptoms: Optional[str] = None
    diagnosis: Optional[str] = None
    notes: Optional[str] = None
    follow_up_date: Optional[date] = None
