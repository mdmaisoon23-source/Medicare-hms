from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.models.hospital import Hospital
from app.services.consultation import (
    create_consultation,
    get_consultation,
    get_consultations,
    update_consultation,
)
from app.schemas.consultation import ConsultationCreate, ConsultationOut, ConsultationUpdate

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/", response_model=ConsultationOut)
def create_consultation_endpoint(consultation_in: ConsultationCreate, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")

    try:
        consultation = create_consultation(db, hospital.id, consultation_in)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return consultation


@router.get("/", response_model=dict)
def list_consultations(
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 50,
    patient_id: str | None = None,
    doctor_id: str | None = None,
):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    consultations, total = get_consultations(db, hospital.id, skip=skip, limit=limit, patient_id=patient_id, doctor_id=doctor_id)
    return {"consultations": consultations, "total": total, "skip": skip, "limit": limit}


@router.get("/{consultation_id}", response_model=ConsultationOut)
def get_consultation_endpoint(consultation_id: str, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    consultation = get_consultation(db, consultation_id, hospital.id)
    if not consultation:
        raise HTTPException(status_code=404, detail="Consultation not found")
    return consultation


@router.patch("/{consultation_id}", response_model=ConsultationOut)
def update_consultation_endpoint(consultation_id: str, consultation_in: ConsultationUpdate, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    consultation = update_consultation(db, consultation_id, hospital.id, consultation_in)
    if not consultation:
        raise HTTPException(status_code=404, detail="Consultation not found")
    return consultation
