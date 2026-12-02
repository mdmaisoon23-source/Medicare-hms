from pydantic import BaseModel
from typing import Optional
from datetime import date


class MedicineCreate(BaseModel):
    name: str
    generic_name: Optional[str] = None
    category: Optional[str] = None
    strength: Optional[str] = None
    form: Optional[str] = None
    hsn_code: Optional[str] = None


class MedicineOut(BaseModel):
    id: str
    hospital_id: str
    name: str
    generic_name: Optional[str] = None
    category: Optional[str] = None
    strength: Optional[str] = None
    form: Optional[str] = None
    hsn_code: Optional[str] = None
    is_active: bool
    created_at: Optional[str] = None

    class Config:
        from_attributes = True


class MedicineBatchCreate(BaseModel):
    medicine_id: str
    batch_number: str
    expiry_date: date
    mrp: float
    purchase_price: float
    received_quantity: int
    supplier_id: Optional[str] = None
    grn_id: Optional[str] = None


class MedicineBatchOut(BaseModel):
    id: str
    medicine_id: str
    hospital_id: str
    batch_number: str
    expiry_date: date
    mrp: float
    purchase_price: float
    received_quantity: int
    remaining_quantity: int
    supplier_id: Optional[str] = None
    grn_id: Optional[str] = None

    class Config:
        from_attributes = True


class DispensingCreate(BaseModel):
    patient_id: str
    prescription_id: Optional[str] = None
    pharmacist_id: str
    items: list[dict]  # [{medicine_batch_id, quantity, rate}]


class DispensingOut(BaseModel):
    id: str
    hospital_id: str
    patient_id: str
    pharmacist_id: str
    dispensed_at: Optional[str] = None
    total_amount: float

    class Config:
        from_attributes = True
