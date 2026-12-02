from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.models.hospital import Hospital
from app.services.billing import (
    create_bill,
    get_bill,
    get_bills,
    record_payment,
)
from app.schemas.billing import BillCreate, BillOut, PaymentCreate

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/bills", response_model=BillOut)
def create_bill_endpoint(bill_in: BillCreate, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    try:
        bill = create_bill(db, hospital.id, bill_in)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return bill


@router.get("/bills", response_model=dict)
def list_bills(
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 50,
    status: str | None = None,
    patient_id: str | None = None,
):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    bills, total = get_bills(db, hospital.id, skip=skip, limit=limit, status=status, patient_id=patient_id)
    return {"bills": bills, "total": total, "skip": skip, "limit": limit}


@router.get("/bills/{bill_id}", response_model=BillOut)
def get_bill_endpoint(bill_id: str, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    bill = get_bill(db, bill_id, hospital.id)
    if not bill:
        raise HTTPException(status_code=404, detail="Bill not found")
    return bill


@router.post("/bills/{bill_id}/payment")
def record_payment_endpoint(bill_id: str, payment_in: PaymentCreate, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    try:
        bill = record_payment(db, bill_id, hospital.id, payment_in)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return {"amount_paid": bill.amount_paid, "amount_due": bill.amount_due, "status": bill.status}
