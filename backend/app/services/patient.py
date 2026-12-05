from sqlalchemy.orm import Session
from app.models.patient import Patient
from app.models.hospital import Hospital
from app.models.user import User
from app.models.admission import Admission
from app.models.appointment import Appointment
from app.models.patient_visit import PatientVisit
from app.models.consultation import Consultation
from app.schemas.patient import PatientRegister, PatientOut, PatientUpdate
import uuid


def _compute_statuses(db: Session, hospital_id: str, patient_ids: list[str]) -> dict[str, str]:
    if not patient_ids:
        return {}

    admitted = {
        row[0]
        for row in db.query(Admission.patient_id).filter(
            Admission.hospital_id == hospital_id,
            Admission.patient_id.in_(patient_ids),
            Admission.status == "admitted",
        ).all()
    }

    visited: set[str] = set()
    for model in (Appointment, PatientVisit, Consultation):
        visited.update(
            row[0]
            for row in db.query(model.patient_id).filter(
                model.hospital_id == hospital_id,
                model.patient_id.in_(patient_ids),
            ).all()
        )

    statuses: dict[str, str] = {}
    for patient_id in patient_ids:
        if patient_id in admitted:
            statuses[patient_id] = "admitted"
        elif patient_id in visited:
            statuses[patient_id] = "outpatient"
        else:
            statuses[patient_id] = "registered"
    return statuses


def _with_status(db: Session, hospital_id: str, patient: PatientOut) -> PatientOut:
    statuses = _compute_statuses(db, hospital_id, [patient.id])
    patient.status = statuses.get(patient.id)
    return patient


def generate_uhid(db: Session, hospital_id: str) -> str:
    hospital = db.query(Hospital).filter(Hospital.id == hospital_id).first()
    prefix = hospital.code if hospital else "H"
    count = db.query(Patient).filter(Patient.hospital_id == hospital_id).count()
    return f"{prefix}-{count + 1:04d}"


def register_patient(db: Session, hospital_id: str, patient_in: PatientRegister) -> PatientOut:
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
    return _with_status(db, hospital_id, PatientOut.model_validate(patient))


def get_patient(db: Session, patient_id: str, hospital_id: str) -> PatientOut | None:
    patient = db.query(Patient).filter(
        Patient.id == patient_id,
        Patient.hospital_id == hospital_id,
        Patient.deleted_at.is_(None),
    ).first()
    if not patient:
        return None
    return _with_status(db, hospital_id, PatientOut.model_validate(patient))


def get_patients(db: Session, hospital_id: str, skip: int = 0, limit: int = 50, search: str | None = None):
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
    patient_outs = [PatientOut.model_validate(p) for p in patients]
    statuses = _compute_statuses(db, hospital_id, [p.id for p in patient_outs])
    for patient_out in patient_outs:
        patient_out.status = statuses.get(patient_out.id)
    return patient_outs, total


def update_patient(db: Session, patient_id: str, hospital_id: str, patient_in) -> PatientOut | None:
    patient = db.query(Patient).filter(
        Patient.id == patient_id,
        Patient.hospital_id == hospital_id,
        Patient.deleted_at.is_(None),
    ).first()
    if not patient:
        return None

    for field, value in patient_in.model_dump(exclude_unset=True).items():
        setattr(patient, field, value)

    db.commit()
    db.refresh(patient)
    return _with_status(db, hospital_id, PatientOut.model_validate(patient))


def soft_delete_patient(db: Session, patient_id: str, hospital_id: str) -> bool:
    from datetime import datetime, timezone
    patient = get_patient(db, patient_id, hospital_id)
    if not patient:
        return False
    patient.deleted_at = datetime.now(timezone.utc)
    patient.is_active = False
    db.commit()
    return True
