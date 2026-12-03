from sqlalchemy.orm import Session
from app.models.consultation import Consultation
from app.models.patient import Patient
from app.models.doctor import Doctor
from app.models.patient_visit import PatientVisit
from app.models.appointment import Appointment
from app.schemas.consultation import ConsultationCreate, ConsultationOut, ConsultationUpdate
import uuid
from datetime import datetime, timezone


def create_consultation(db: Session, hospital_id: str, consultation_in: ConsultationCreate) -> ConsultationOut:
    patient = db.query(Patient).filter(
        Patient.id == consultation_in.patient_id,
        Patient.hospital_id == hospital_id,
        Patient.deleted_at.is_(None),
    ).first()
    if not patient:
        raise ValueError("Patient not found in this hospital")

    doctor = db.query(Doctor).filter(
        Doctor.id == consultation_in.doctor_id,
        Doctor.hospital_id == hospital_id,
    ).first()
    if not doctor:
        raise ValueError("Doctor not found in this hospital")

    consultation = Consultation(
        id=str(uuid.uuid4()),
        hospital_id=hospital_id,
        patient_id=consultation_in.patient_id,
        visit_id=consultation_in.visit_id,
        doctor_id=consultation_in.doctor_id,
        consultation_date=consultation_in.consultation_date or datetime.now(timezone.utc),
        vitals=consultation_in.vitals,
        symptoms=consultation_in.symptoms,
        diagnosis=consultation_in.diagnosis,
        notes=consultation_in.notes,
        follow_up_date=consultation_in.follow_up_date,
    )
    db.add(consultation)
    db.commit()
    db.refresh(consultation)
    return ConsultationOut.model_validate(consultation)


def get_consultation(db: Session, consultation_id: str, hospital_id: str) -> ConsultationOut | None:
    consultation = db.query(Consultation).filter(
        Consultation.id == consultation_id,
        Consultation.hospital_id == hospital_id,
        Consultation.deleted_at.is_(None),
    ).first()
    if not consultation:
        return None
    return ConsultationOut.model_validate(consultation)


def get_consultations(
    db: Session,
    hospital_id: str,
    skip: int = 0,
    limit: int = 50,
    patient_id: str | None = None,
    doctor_id: str | None = None,
):
    query = db.query(Consultation).filter(
        Consultation.hospital_id == hospital_id,
        Consultation.deleted_at.is_(None),
    )
    if patient_id:
        query = query.filter(Consultation.patient_id == patient_id)
    if doctor_id:
        query = query.filter(Consultation.doctor_id == doctor_id)

    total = query.count()
    consultations = query.offset(skip).limit(limit).all()
    return [ConsultationOut.model_validate(c) for c in consultations], total


def update_consultation(db: Session, consultation_id: str, hospital_id: str, consultation_in: ConsultationUpdate) -> ConsultationOut | None:
    consultation = get_consultation(db, consultation_id, hospital_id)
    if not consultation:
        return None

    for field, value in consultation_in.model_dump(exclude_unset=True).items():
        setattr(consultation, field, value)

    db.commit()
    db.refresh(consultation)
    return ConsultationOut.model_validate(consultation)
