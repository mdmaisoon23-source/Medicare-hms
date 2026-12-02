from sqlalchemy.orm import Session
from app.models.admission import Admission
from app.models.bed import Bed
from app.models.ward import Ward
from app.models.patient import Patient
from app.models.user import User
from app.schemas.admission import (
    WardCreate, WardOut,
    BedCreate, BedOut,
    AdmissionCreate, AdmissionOut, AdmissionUpdate,
)
import uuid
from datetime import datetime, timezone


def create_ward(db: Session, hospital_id: str, ward_in: WardCreate) -> Ward:
    ward = Ward(
        id=str(uuid.uuid4()),
        hospital_id=hospital_id,
        name=ward_in.name,
        floor=ward_in.floor,
    )
    db.add(ward)
    db.commit()
    db.refresh(ward)
    return ward


def get_wards(db: Session, hospital_id: str):
    return db.query(Ward).filter(
        Ward.hospital_id == hospital_id,
        Ward.deleted_at.is_(None),
    ).all()


def create_bed(db: Session, hospital_id: str, bed_in: BedCreate) -> Bed:
    bed = Bed(
        id=str(uuid.uuid4()),
        ward_id=bed_in.ward_id,
        bed_number=bed_in.bed_number,
        bed_type=bed_in.bed_type,
        daily_rate=bed_in.daily_rate,
    )
    db.add(bed)
    db.commit()
    db.refresh(bed)
    return bed


def get_beds(db: Session, hospital_id: str):
    return db.query(Bed).filter(
        Bed.deleted_at.is_(None),
    ).join(Ward).filter(Ward.hospital_id == hospital_id).all()


def get_bed_board(db: Session, hospital_id: str):
    """Get bed occupancy status for all wards."""
    wards = db.query(Ward).filter(
        Ward.hospital_id == hospital_id,
        Ward.deleted_at.is_(None),
    ).all()
    result = []
    for ward in wards:
        beds = db.query(Bed).filter(
            Bed.ward_id == ward.id,
            Bed.deleted_at.is_(None),
        ).all()
        result.append({
            "ward_id": ward.id,
            "ward_name": ward.name,
            "beds": [
                {
                    "id": b.id,
                    "bed_number": b.bed_number,
                    "bed_type": b.bed_type,
                    "status": b.status,
                    "daily_rate": b.daily_rate,
                }
                for b in beds
            ],
        })
    return result


def admit_patient(db: Session, hospital_id: str, admission_in: AdmissionCreate) -> Admission:
    patient = db.query(Patient).filter(
        Patient.id == admission_in.patient_id,
        Patient.hospital_id == hospital_id,
        Patient.deleted_at.is_(None),
    ).first()
    if not patient:
        raise ValueError("Patient not found in this hospital")

    bed = None
    if admission_in.bed_id:
        bed = db.query(Bed).filter(
            Bed.id == admission_in.bed_id,
            Bed.status == "vacant",
        ).first()
        if not bed:
            raise ValueError("Bed not available or already occupied")
        bed.status = "occupied"

    admission = Admission(
        id=str(uuid.uuid4()),
        hospital_id=hospital_id,
        patient_id=admission_in.patient_id,
        bed_id=admission_in.bed_id,
        admitted_by=admission_in.admitted_by,
        admission_date=admission_in.admission_date or datetime.now(timezone.utc),
        diagnosis=admission_in.diagnosis,
        status="admitted",
    )
    db.add(admission)
    db.commit()
    db.refresh(admission)
    return admission


def get_admissions(db: Session, hospital_id: str, status: str | None = None):
    query = db.query(Admission).filter(
        Admission.hospital_id == hospital_id,
        Admission.deleted_at.is_(None),
    )
    if status:
        query = query.filter(Admission.status == status)
    return query.all()


def discharge_patient(db: Session, admission_id: str, hospital_id: str) -> Admission | None:
    admission = db.query(Admission).filter(
        Admission.id == admission_id,
        Admission.hospital_id == hospital_id,
        Admission.deleted_at.is_(None),
    ).first()
    if not admission:
        return None

    admission.status = "discharged"
    admission.discharge_date = datetime.now(timezone.utc)

    if admission.bed_id:
        bed = db.query(Bed).filter(Bed.id == admission.bed_id).first()
        if bed:
            bed.status = "vacant"

    db.commit()
    db.refresh(admission)
    return admission
