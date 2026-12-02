from sqlalchemy.orm import Session
from app.models.lab_test import LabTest
from app.models.lab_order import LabOrder
from app.models.lab_sample import LabSample
from app.models.patient import Patient
from app.models.user import User
from app.schemas.lab import LabTestCreate, LabTestOut, LabOrderCreate, LabOrderOut, LabResultEntry
import uuid
from datetime import datetime, timezone


def create_lab_test(db: Session, hospital_id: str, test_in: LabTestCreate) -> LabTest:
    """Create a new lab test in the catalog."""
    lab_test = LabTest(
        id=str(uuid.uuid4()),
        hospital_id=hospital_id,
        name=test_in.name,
        category=test_in.category,
        price=test_in.price,
        sample_type=test_in.sample_type,
        normal_range=test_in.normal_range,
        unit=test_in.unit,
    )
    db.add(lab_test)
    db.commit()
    db.refresh(lab_test)
    return lab_test


def get_lab_tests(db: Session, hospital_id: str, skip: int = 0, limit: int = 50):
    """List lab tests with pagination."""
    query = db.query(LabTest).filter(
        LabTest.hospital_id == hospital_id,
        LabTest.deleted_at.is_(None),
    )
    total = query.count()
    tests = query.offset(skip).limit(limit).all()
    return tests, total


def create_lab_order(db: Session, hospital_id: str, order_in: LabOrderCreate) -> LabOrder:
    """Create a new lab order."""
    patient = db.query(Patient).filter(
        Patient.id == order_in.patient_id,
        Patient.hospital_id == hospital_id,
        Patient.deleted_at.is_(None),
    ).first()
    if not patient:
        raise ValueError("Patient not found in this hospital")

    order = LabOrder(
        id=str(uuid.uuid4()),
        hospital_id=hospital_id,
        patient_id=order_in.patient_id,
        consultation_id=order_in.consultation_id,
        test_id=order_in.test_id,
        ordered_by=order_in.ordered_by,
        order_date=datetime.now(timezone.utc),
        status="ordered",
    )
    db.add(order)
    db.commit()
    db.refresh(order)
    return order


def get_lab_orders(
    db: Session,
    hospital_id: str,
    skip: int = 0,
    limit: int = 50,
    status: str | None = None,
):
    """List lab orders with filtering and pagination."""
    query = db.query(LabOrder).filter(
        LabOrder.hospital_id == hospital_id,
        LabOrder.deleted_at.is_(None),
    )
    if status:
        query = query.filter(LabOrder.status == status)

    total = query.count()
    orders = query.offset(skip).limit(limit).all()
    return orders, total


def enter_lab_result(db: Session, order_id: str, hospital_id: str, result_in: LabResultEntry) -> LabOrder:
    """Enter lab test results."""
    order = db.query(LabOrder).filter(
        LabOrder.id == order_id,
        LabOrder.hospital_id == hospital_id,
        LabOrder.deleted_at.is_(None),
    ).first()
    if not order:
        raise ValueError("Lab order not found")

    order.result_value = result_in.result_value
    order.verified_by = result_in.verified_by
    order.verified_at = datetime.now(timezone.utc)
    order.status = "completed"

    db.commit()
    db.refresh(order)
    return order
