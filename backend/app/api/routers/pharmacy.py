from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.models.hospital import Hospital
from app.services.pharmacy import (
    create_medicine,
    get_medicines,
    create_medicine_batch,
    dispense_medicine,
    get_low_stock_alerts,
    get_expiry_alerts,
)
from app.schemas.pharmacy import (
    MedicineCreate, MedicineOut,
    MedicineBatchCreate, MedicineBatchOut,
    DispensingCreate, DispensingOut,
)

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/medicines", response_model=MedicineOut)
def create_medicine_endpoint(medicine_in: MedicineCreate, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    medicine = create_medicine(db, hospital.id, medicine_in)
    return medicine


@router.get("/medicines", response_model=dict)
def list_medicines(db: Session = Depends(get_db), skip: int = 0, limit: int = 50, search: str | None = None):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    medicines, total = get_medicines(db, hospital.id, skip=skip, limit=limit, search=search)
    return {"medicines": medicines, "total": total, "skip": skip, "limit": limit}


@router.post("/batches", response_model=MedicineBatchOut)
def create_medicine_batch_endpoint(batch_in: MedicineBatchCreate, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    batch = create_medicine_batch(db, hospital.id, batch_in)
    return batch


@router.post("/dispense", response_model=DispensingOut)
def dispense_medicine_endpoint(dispensing_in: DispensingCreate, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    try:
        dispensing = dispense_medicine(db, hospital.id, dispensing_in, dispensing_in.pharmacist_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return dispensing


@router.get("/alerts/low-stock")
def low_stock_alerts(db: Session = Depends(get_db), threshold: int = 10):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    batches = get_low_stock_alerts(db, hospital.id, threshold=threshold)
    return [{"batch_id": b.id, "batch_number": b.batch_number, "medicine_id": b.medicine_id, "remaining_quantity": b.remaining_quantity} for b in batches]


@router.get("/alerts/expiry")
def expiry_alerts(db: Session = Depends(get_db), days_ahead: int = 30):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    batches = get_expiry_alerts(db, hospital.id, days_ahead=days_ahead)
    return [{"batch_id": b.id, "batch_number": b.batch_number, "expiry_date": str(b.expiry_date), "remaining_quantity": b.remaining_quantity} for b in batches]
