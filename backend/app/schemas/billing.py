from pydantic import BaseModel
from typing import Optional
from datetime import date


class BillCreate(BaseModel):
    patient_id: str
    appointment_id: Optional[str] = None
    bill_type: str
    items: list[dict]  # [{item_type, item_id, description, quantity, rate}]
    tax_amount: float = 0.0
    discount_amount: float = 0.0
    payment_mode: Optional[str] = None


class BillOut(BaseModel):
    id: str
    hospital_id: str
    patient_id: str
    bill_number: str
    bill_type: str
    subtotal: float
    tax_amount: float
    discount_amount: float
    grand_total: float
    amount_paid: float
    amount_due: float
    payment_mode: Optional[str] = None
    status: str
    created_at: Optional[str] = None

    class Config:
        from_attributes = True


class PaymentCreate(BaseModel):
    bill_id: str
    amount: float
    mode: str
    transaction_id: Optional[str] = None
    received_by: Optional[str] = None
