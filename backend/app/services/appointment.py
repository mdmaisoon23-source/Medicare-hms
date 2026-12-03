from sqlalchemy.orm import Session
from app.models.appointment import Appointment
from app.models.appointment_slot import AppointmentSlot
from app.models.patient import Patient
from app.models.doctor import Doctor
from app.models.patient_visit import PatientVisit
from app.schemas.appointment import AppointmentCreate, AppointmentOut, AppointmentUpdate
import uuid
from datetime import datetime, timezone


def create_appointment(db: Session, hospital_id: str, appointment_in: AppointmentCreate, created_by: str | None = None) -> AppointmentOut:
    patient = db.query(Patient).filter(
        Patient.id == appointment_in.patient_id,
        Patient.hospital_id == hospital_id,
        Patient.deleted_at.is_(None),
    ).first()
    if not patient:
        raise ValueError("Patient not found in this hospital")

    doctor = db.query(Doctor).filter(
        Doctor.id == appointment_in.doctor_id,
        Doctor.hospital_id == hospital_id,
    ).first()
    if not doctor:
        raise ValueError("Doctor not found in this hospital")

    visit = None
    if appointment_in.appointment_type == "walk_in":
        visit_number = f"V{int(datetime.now(timezone.utc).timestamp())}"
        visit = PatientVisit(
            id=str(uuid.uuid4()),
            patient_id=appointment_in.patient_id,
            hospital_id=hospital_id,
            visit_number=visit_number,
            visit_type="OP",
            visit_date=datetime.now(timezone.utc),
            status="checked_in",
        )
        db.add(visit)
        db.flush()

    today = appointment_in.appointment_date
    last_token = (
        db.query(Appointment)
        .filter(
            Appointment.hospital_id == hospital_id,
            Appointment.doctor_id == appointment_in.doctor_id,
            Appointment.appointment_date == today,
            Appointment.token_number.isnot(None),
        )
        .order_by(Appointment.token_number.desc())
        .first()
    )
    token_number = (last_token.token_number + 1) if last_token else 1

    appointment = Appointment(
        id=str(uuid.uuid4()),
        hospital_id=hospital_id,
        patient_id=appointment_in.patient_id,
        doctor_id=appointment_in.doctor_id,
        appointment_date=today,
        appointment_type=appointment_in.appointment_type,
        status="scheduled",
        token_number=token_number,
        reason=appointment_in.reason,
        visit_id=visit.id if visit else None,
        created_by=created_by,
    )
    db.add(appointment)
    db.commit()
    db.refresh(appointment)
    return AppointmentOut.model_validate(appointment)


def get_appointment(db: Session, appointment_id: str, hospital_id: str) -> AppointmentOut | None:
    appointment = db.query(Appointment).filter(
        Appointment.id == appointment_id,
        Appointment.hospital_id == hospital_id,
        Appointment.deleted_at.is_(None),
    ).first()
    if not appointment:
        return None
    return AppointmentOut.model_validate(appointment)


def get_appointments(
    db: Session,
    hospital_id: str,
    skip: int = 0,
    limit: int = 50,
    doctor_id: str | None = None,
    status: str | None = None,
    appointment_date: str | None = None,
):
    query = db.query(Appointment).filter(
        Appointment.hospital_id == hospital_id,
        Appointment.deleted_at.is_(None),
    )
    if doctor_id:
        query = query.filter(Appointment.doctor_id == doctor_id)
    if status:
        query = query.filter(Appointment.status == status)
    if appointment_date:
        query = query.filter(Appointment.appointment_date == appointment_date)

    total = query.count()
    appointments = query.offset(skip).limit(limit).all()
    return [AppointmentOut.model_validate(a) for a in appointments], total


def update_appointment(db: Session, appointment_id: str, hospital_id: str, appointment_in: AppointmentUpdate) -> AppointmentOut | None:
    appointment = get_appointment(db, appointment_id, hospital_id)
    if not appointment:
        return None

    for field, value in appointment_in.model_dump(exclude_unset=True).items():
        setattr(appointment, field, value)

    db.commit()
    db.refresh(appointment)
    return AppointmentOut.model_validate(appointment)


def soft_delete_appointment(db: Session, appointment_id: str, hospital_id: str) -> bool:
    from datetime import datetime, timezone
    appointment = get_appointment(db, appointment_id, hospital_id)
    if not appointment:
        return False
    appointment.deleted_at = datetime.now(timezone.utc)
    appointment.status = "cancelled"
    db.commit()
    return True
