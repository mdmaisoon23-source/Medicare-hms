from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class WardCreate(BaseModel):
    name: str
    floor: Optional[int] = None


class WardOut(BaseModel):
    id: str
    hospital_id: str
    name: str
    floor: Optional[int] = None
    is_active: bool

    class Config:
        from_attributes = True


class BedCreate(BaseModel):
    ward_id: str
    bed_number: str
    bed_type: str
    daily_rate: float = 0.0


class BedOut(BaseModel):
    id: str
    ward_id: str
    bed_number: str
    bed_type: str
    daily_rate: float
    status: str
    is_active: bool

    class Config:
        from_attributes = True


class AdmissionCreate(BaseModel):
    patient_id: str
    bed_id: Optional[str] = None
    admitted_by: Optional[str] = None
    admission_date: Optional[datetime] = None
    diagnosis: Optional[str] = None


class AdmissionOut(BaseModel):
    id: str
    hospital_id: str
    patient_id: str
    bed_id: Optional[str] = None
    admitted_by: Optional[str] = None
    admission_date: Optional[datetime] = None
    discharge_date: Optional[datetime] = None
    diagnosis: Optional[str] = None
    status: str

    class Config:
        from_attributes = True


class AdmissionUpdate(BaseModel):
    discharge_date: Optional[datetime] = None
    diagnosis: Optional[str] = None
    status: Optional[str] = None
    bed_id: Optional[str] = None
