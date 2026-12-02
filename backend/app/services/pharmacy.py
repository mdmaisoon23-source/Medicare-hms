from sqlalchemy.orm import Session
from app.models.medicine import Medicine
from app.models.medicine_batch import MedicineBatch
from app.models.dispensing import Dispensing
from app.models.dispensing_item import DispensingItem
from app.models.patient import Patient
from app.schemas.pharmacy import (
    MedicineCreate, MedicineOut,
    MedicineBatchCreate, MedicineBatchOut,
    DispensingCreate, DispensingOut,
)
import uuid
from datetime import datetime, timezone


def create_medicine(db: Session, hospital_id: str, medicine_in: MedicineCreate) -> Medicine:
    """Create a new medicine in the master catalog."""
    medicine = Medicine(
        id=str(uuid.uuid4()),
        hospital_id=hospital_id,
        name=medicine_in.name,
        generic_name=medicine_in.generic_name,
        category=medicine_in.category,
        strength=medicine_in.strength,
        form=medicine_in.form,
        hsn_code=medicine_in.hsn_code,
    )
    db.add(medicine)
    db.commit()
    db.refresh(medicine)
    return medicine


def get_medicines(db: Session, hospital_id: str, skip: int = 0, limit: int = 50, search: str | None = None):
    """List medicines with pagination and optional search."""
    query = db.query(Medicine).filter(
        Medicine.hospital_id == hospital_id,
        Medicine.deleted_at.is_(None),
    )
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (Medicine.name.ilike(search_term))
            | (Medicine.generic_name.ilike(search_term))
        )
    total = query.count()
    medicines = query.offset(skip).limit(limit).all()
    return medicines, total


def create_medicine_batch(db: Session, hospital_id: str, batch_in: MedicineBatchCreate) -> MedicineBatch:
    """Receive a new medicine batch (stock in)."""
    batch = MedicineBatch(
        id=str(uuid.uuid4()),
        medicine_id=batch_in.medicine_id,
        hospital_id=hospital_id,
        batch_number=batch_in.batch_number,
        expiry_date=batch_in.expiry_date,
        mrp=batch_in.mrp,
        purchase_price=batch_in.purchase_price,
        received_quantity=batch_in.received_quantity,
        remaining_quantity=batch_in.received_quantity,
        supplier_id=batch_in.supplier_id,
        grn_id=batch_in.grn_id,
    )
    db.add(batch)
    db.commit()
    db.refresh(batch)
    return batch


def dispense_medicine(db: Session, hospital_id: str, dispensing_in: DispensingCreate, pharmacist_id: str) -> Dispensing:
    """Dispense medicine with atomic inventory deduction. Stock must never go negative."""
    patient = db.query(Patient).filter(
        Patient.id == dispensing_in.patient_id,
        Patient.hospital_id == hospital_id,
        Patient.deleted_at.is_(None),
    ).first()
    if not patient:
        raise ValueError("Patient not found in this hospital")

    total_amount = 0.0

    # Validate and deduct stock for each item
    for item in dispensing_in.items:
        batch = db.query(MedicineBatch).filter(
            MedicineBatch.id == item["medicine_batch_id"],
            MedicineBatch.hospital_id == hospital_id,
        ).first()
        if not batch:
            raise ValueError(f"Medicine batch {item['medicine_batch_id']} not found")
        if batch.remaining_quantity < item["quantity"]:
            raise ValueError(f"Insufficient stock for batch {batch.batch_number}. Available: {batch.remaining_quantity}, Requested: {item['quantity']}")
        batch.remaining_quantity -= item["quantity"]
        total_amount += item["quantity"] * item["rate"]

    dispensing = Dispensing(
        id=str(uuid.uuid4()),
        hospital_id=hospital_id,
        prescription_id=dispensing_in.prescription_id,
        patient_id=dispensing_in.patient_id,
        pharmacist_id=pharmacist_id,
        dispensed_at=datetime.now(timezone.utc),
        total_amount=total_amount,
    )
    db.add(dispensing)
    db.flush()

    for item in dispensing_in.items:
        dispensing_item = DispensingItem(
            id=str(uuid.uuid4()),
            dispensing_id=dispensing.id,
            medicine_batch_id=item["medicine_batch_id"],
            quantity=item["quantity"],
            rate=item["rate"],
            amount=item["quantity"] * item["rate"],
        )
        db.add(dispensing_item)

    db.commit()
    db.refresh(dispensing)
    return dispensing


def get_low_stock_alerts(db: Session, hospital_id: str, threshold: int = 10):
    """Get medicine batches with low stock."""
    return db.query(MedicineBatch).filter(
        MedicineBatch.hospital_id == hospital_id,
        MedicineBatch.remaining_quantity <= threshold,
        MedicineBatch.remaining_quantity > 0,
    ).all()


def get_expiry_alerts(db: Session, hospital_id: str, days_ahead: int = 30):
    """Get medicine batches expiring soon."""
    from datetime import date, timedelta
    cutoff = date.today() + timedelta(days=days_ahead)
    return db.query(MedicineBatch).filter(
        MedicineBatch.hospital_id == hospital_id,
        MedicineBatch.expiry_date <= cutoff,
        MedicineBatch.remaining_quantity > 0,
    ).all()
