from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.models.hospital import Hospital
from app.services.lab import (
    create_lab_test,
    get_lab_tests,
    create_lab_order,
    get_lab_orders,
    enter_lab_result,
)
from app.schemas.lab import LabTestCreate, LabTestOut, LabOrderCreate, LabOrderOut, LabResultEntry

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/tests", response_model=LabTestOut)
def create_lab_test_endpoint(test_in: LabTestCreate, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    lab_test = create_lab_test(db, hospital.id, test_in)
    return lab_test


@router.get("/tests", response_model=dict)
def list_lab_tests(db: Session = Depends(get_db), skip: int = 0, limit: int = 50):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    tests, total = get_lab_tests(db, hospital.id, skip=skip, limit=limit)
    return {"tests": tests, "total": total, "skip": skip, "limit": limit}


@router.post("/orders", response_model=LabOrderOut)
def create_lab_order_endpoint(order_in: LabOrderCreate, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    try:
        order = create_lab_order(db, hospital.id, order_in)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return order


@router.get("/orders", response_model=dict)
def list_lab_orders(
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 50,
    status: str | None = None,
):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    orders, total = get_lab_orders(db, hospital.id, skip=skip, limit=limit, status=status)
    return {"orders": orders, "total": total, "skip": skip, "limit": limit}


@router.patch("/orders/{order_id}/result")
def enter_lab_result_endpoint(order_id: str, result_in: LabResultEntry, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    try:
        order = enter_lab_result(db, order_id, hospital.id, result_in)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return {"status": order.status, "result_value": order.result_value, "verified_at": str(order.verified_at)}
