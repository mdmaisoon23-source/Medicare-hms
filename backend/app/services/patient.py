from sqlalchemy.orm import Session
from app.models.patient import Patient
from app.models.hospital import Hospital
from app.models.user import User
from app.schemas.patient import PatientRegister, PatientOut
import uuid


def generate_uhid(db: Session, hospital_id: str) -> str:
    """Generate a unique UHID for a patient."""
    hospital = db.query(Hospital).filter(Hospital.id == hospital_id).first()
    prefix = hospital.code if hospital else "H"
    count = db.query(Patient).filter(Patient.hospital_id == hospital_id).count()
    return f"{prefix}-{count + 1:04d}"


def register_patient(db: Session, hospital_id: str, patient_in: PatientRegister) -> Patient:
    """Register a new patient with UHID."""
    uhid = patient_in.uhid or generate_uhid(db, hospital_id)

    existing = db.query(Patient).filter(Patient.uhid == uhid, Patient.hospital_id == hospital_id).first()
    if existing:
        raise ValueError(f"Patient with UHID {uhid} already exists")

    patient = Patient(
        id=str(uuid.uuid4()),
        hospital_id=hospital_id,
        user_id=patient_in.user_id,
        uhid=uhid,
        first_name=patient_in.first_name,
        last_name=patient_in.last_name,
        date_of_birth=patient_in.date_of_birth,
        gender=patient_in.gender,
        blood_group=patient_in.blood_group,
        phone=patient_in.phone,
        address=patient_in.address,
        emergency_contact_name=patient_in.emergency_contact_name,
        emergency_contact_phone=patient_in.emergency_contact_phone,
        allergies=patient_in.allergies,
        chronic_conditions=patient_in.chronic_conditions,
    )
    db.add(patient)
    db.commit()
    db.refresh(patient)
    return patient


def get_patient(db: Session, patient_id: str, hospital_id: str) -> Patient | None:
    """Get a patient by ID, scoped to hospital."""
    return db.query(Patient).filter(
        Patient.id == patient_id,
        Patient.hospital_id == hospital_id,
        Patient.deleted_at.is_(None),
    ).first()


def get_patients(
    db: Session,
    hospital_id: str,
    skip: int = 0,
    limit: int = 50,
    search: str | None = None,
):
    """List patients for a hospital with pagination and optional search."""
    query = db.query(Patient).filter(
        Patient.hospital_id == hospital_id,
        Patient.deleted_at.is_(None),
    )
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (Patient.first_name.ilike(search_term))
            | (Patient.last_name.ilike(search_term))
            | (Patient.uhid.ilike(search_term))
            | (Patient.phone.ilike(search_term))
        )
    total = query.count()
    patients = query.offset(skip).limit(limit).all()
    return patients, total


def update_patient(db: Session, patient_id: str, hospital_id: str, patient_in) -> Patient | None:
    """Update patient details."""
    patient = get_patient(db, patient_id, hospital_id)
    if not patient:
        return None

    for field, value in patient_in.model_dump(exclude_unset=True).items():
        setattr(patient, field, value)

    db.commit()
    db.refresh(patient)
    return patient


def soft_delete_patient(db: Session, patient_id: str, hospital_id: str) -> bool:
    """Soft delete a patient (never hard delete medical records)."""
    from datetime import datetime, timezone
    patient = get_patient(db, patient_id, hospital_id)
    if not patient:
        return False
    patient.deleted_at = datetime.now(timezone.utc)
    patient.is_active = False
    db.commit()
    return True
