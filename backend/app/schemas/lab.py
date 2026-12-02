from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class LabTestCreate(BaseModel):
    name: str
    category: Optional[str] = None
    price: float = 0.0
    sample_type: Optional[str] = None
    normal_range: Optional[str] = None
    unit: Optional[str] = None


class LabTestOut(BaseModel):
    id: str
    hospital_id: str
    name: str
    category: Optional[str] = None
    price: float
    sample_type: Optional[str] = None
    normal_range: Optional[str] = None
    unit: Optional[str] = None
    is_active: bool

    class Config:
        from_attributes = True


class LabOrderCreate(BaseModel):
    patient_id: str
    consultation_id: Optional[str] = None
    test_id: str
    ordered_by: str


class LabOrderOut(BaseModel):
    id: str
    hospital_id: str
    patient_id: str
    test_id: str
    ordered_by: str
    order_date: Optional[datetime] = None
    status: str
    result_value: Optional[str] = None
    verified_by: Optional[str] = None
    verified_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class LabResultEntry(BaseModel):
    result_value: str
    verified_by: str
