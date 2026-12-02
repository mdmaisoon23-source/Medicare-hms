from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.models.hospital import Hospital
from app.services.admission import (
    create_ward, get_wards,
    create_bed, get_beds, get_bed_board,
    admit_patient, get_admissions, discharge_patient,
)
from app.schemas.admission import (
    WardCreate, WardOut,
    BedCreate, BedOut,
    AdmissionCreate, AdmissionOut, AdmissionUpdate,
)

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Wards
@router.post("/wards", response_model=dict)
def create_ward_endpoint(ward_in: WardCreate, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    ward = create_ward(db, hospital.id, ward_in)
    return {"id": ward.id, "name": ward.name}


@router.get("/wards", response_model=dict)
def list_wards(db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    wards = get_wards(db, hospital.id)
    return {"wards": wards}


# Beds
@router.post("/beds", response_model=dict)
def create_bed_endpoint(bed_in: BedCreate, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    bed = create_bed(db, hospital.id, bed_in)
    return {"id": bed.id, "bed_number": bed.bed_number, "status": bed.status}


@router.get("/beds", response_model=dict)
def list_beds(db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    beds = get_beds(db, hospital.id)
    return {"beds": beds}


@router.get("/bed-board", response_model=dict)
def bed_board(db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    board = get_bed_board(db, hospital.id)
    return {"board": board}


# Admissions
@router.post("/", response_model=dict)
def admit_patient_endpoint(admission_in: AdmissionCreate, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    try:
        admission = admit_patient(db, hospital.id, admission_in)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return {"id": admission.id, "status": admission.status, "patient_id": admission.patient_id}


@router.get("/", response_model=dict)
def list_admissions(db: Session = Depends(get_db), status: str | None = None):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    admissions = get_admissions(db, hospital.id, status=status)
    return {"admissions": admissions}


@router.patch("/{admission_id}/discharge")
def discharge_patient_endpoint(admission_id: str, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    admission = discharge_patient(db, admission_id, hospital.id)
    if not admission:
        raise HTTPException(status_code=404, detail="Admission not found")
    return {"id": admission.id, "status": admission.status, "discharge_date": str(admission.discharge_date)}
