from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.models.hospital import Hospital
from app.services.patient import (
    register_patient,
    get_patient,
    get_patients,
    update_patient,
    soft_delete_patient,
)
from app.schemas.patient import PatientRegister, PatientOut, PatientUpdate
from app.services.audit import log_action

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/", response_model=PatientOut)
def register_patient_endpoint(patient_in: PatientRegister, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")

    try:
        patient = register_patient(db, hospital.id, patient_in)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    log_action(db, hospital.id, "create", "patient", patient.id, new_values=patient.model_dump())
    return patient


@router.get("/", response_model=dict)
def list_patients(db: Session = Depends(get_db), skip: int = 0, limit: int = 50, search: str | None = None):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    patients, total = get_patients(db, hospital.id, skip=skip, limit=limit, search=search)
    return {"patients": patients, "total": total, "skip": skip, "limit": limit}


@router.get("/{patient_id}", response_model=PatientOut)
def get_patient_endpoint(patient_id: str, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    patient = get_patient(db, patient_id, hospital.id)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient


@router.patch("/{patient_id}", response_model=PatientOut)
def update_patient_endpoint(patient_id: str, patient_in: PatientUpdate, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    patient = update_patient(db, patient_id, hospital.id, patient_in)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    log_action(db, hospital.id, "update", "patient", patient.id, new_values=patient.model_dump())
    return patient


@router.delete("/{patient_id}")
def delete_patient_endpoint(patient_id: str, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    success = soft_delete_patient(db, patient_id, hospital.id)
    if not success:
        raise HTTPException(status_code=404, detail="Patient not found")
    log_action(db, hospital.id, "delete", "patient", patient_id, old_values={"id": patient_id})
    return {"message": "Patient soft-deleted"}
