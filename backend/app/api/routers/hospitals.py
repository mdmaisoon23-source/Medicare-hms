from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.models.hospital import Hospital
from app.services.auth import get_user_out
from app.schemas.hospital import HospitalCreate, HospitalOut

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/", response_model=HospitalOut)
def create_hospital(hospital_in: HospitalCreate, db: Session = Depends(get_db)):
    existing = db.query(Hospital).filter(Hospital.code == hospital_in.code).first()
    if existing:
        raise HTTPException(status_code=400, detail="Hospital code already exists")
    hospital = Hospital(
        id=hospital_in.code.lower().replace(" ", "-"),
        name=hospital_in.name,
        code=hospital_in.code,
        address=hospital_in.address,
        phone=hospital_in.phone,
        email=hospital_in.email,
    )
    db.add(hospital)
    db.commit()
    db.refresh(hospital)
    return hospital


@router.get("/", response_model=list[HospitalOut])
def list_hospitals(db: Session = Depends(get_db)):
    return db.query(Hospital).filter(Hospital.deleted_at.is_(None)).all()


@router.get("/{hospital_id}", response_model=HospitalOut)
def get_hospital(hospital_id: str, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(
        Hospital.id == hospital_id,
        Hospital.deleted_at.is_(None),
    ).first()
    if not hospital:
        raise HTTPException(status_code=404, detail="Hospital not found")
    return hospital
