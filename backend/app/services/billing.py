from sqlalchemy.orm import Session
from app.models.bill import Bill
from app.models.bill_item import BillItem
from app.models.payment import Payment
from app.models.patient import Patient
from app.schemas.billing import BillCreate, BillOut, PaymentCreate
import uuid
from datetime import datetime, timezone


def create_bill(db: Session, hospital_id: str, bill_in: BillCreate) -> BillOut:
    patient = db.query(Patient).filter(
        Patient.id == bill_in.patient_id,
        Patient.hospital_id == hospital_id,
        Patient.deleted_at.is_(None),
    ).first()
    if not patient:
        raise ValueError("Patient not found in this hospital")

    subtotal = sum(item["rate"] * item["quantity"] for item in bill_in.items)
    grand_total = subtotal + bill_in.tax_amount - bill_in.discount_amount

    bill = Bill(
        id=str(uuid.uuid4()),
        hospital_id=hospital_id,
        patient_id=bill_in.patient_id,
        appointment_id=bill_in.appointment_id,
        bill_number=f"INV{int(datetime.now(timezone.utc).timestamp())}",
        bill_type=bill_in.bill_type,
        subtotal=subtotal,
        tax_amount=bill_in.tax_amount,
        discount_amount=bill_in.discount_amount,
        grand_total=grand_total,
        amount_paid=0.0,
        amount_due=grand_total,
        payment_mode=bill_in.payment_mode,
        status="draft",
    )
    db.add(bill)
    db.flush()

    for item in bill_in.items:
        bill_item = BillItem(
            id=str(uuid.uuid4()),
            bill_id=bill.id,
            item_type=item["item_type"],
            item_id=item["item_id"],
            description=item["description"],
            quantity=item["quantity"],
            rate=item["rate"],
            amount=item["rate"] * item["quantity"],
        )
        db.add(bill_item)

    db.commit()
    db.refresh(bill)
    return BillOut.model_validate(bill)


def get_bill(db: Session, bill_id: str, hospital_id: str) -> BillOut | None:
    bill = db.query(Bill).filter(
        Bill.id == bill_id,
        Bill.hospital_id == hospital_id,
        Bill.deleted_at.is_(None),
    ).first()
    if not bill:
        return None
    return BillOut.model_validate(bill)


def get_bills(
    db: Session,
    hospital_id: str,
    skip: int = 0,
    limit: int = 50,
    status: str | None = None,
    patient_id: str | None = None,
):
    query = db.query(Bill).filter(
        Bill.hospital_id == hospital_id,
        Bill.deleted_at.is_(None),
    )
    if status:
        query = query.filter(Bill.status == status)
    if patient_id:
        query = query.filter(Bill.patient_id == patient_id)

    total = query.count()
    bills = query.offset(skip).limit(limit).all()
    return [BillOut.model_validate(b) for b in bills], total


def record_payment(db: Session, bill_id: str, hospital_id: str, payment_in: PaymentCreate) -> BillOut:
    bill = get_bill(db, bill_id, hospital_id)
    if not bill:
        raise ValueError("Bill not found")

    payment = Payment(
        id=str(uuid.uuid4()),
        bill_id=bill_id,
        amount=payment_in.amount,
        mode=payment_in.mode,
        transaction_id=payment_in.transaction_id,
        paid_at=datetime.now(timezone.utc),
        received_by=payment_in.received_by,
    )
    db.add(payment)

    bill.amount_paid += payment_in.amount
    bill.amount_due = max(0, bill.grand_total - bill.amount_paid)
    if bill.amount_due == 0:
        bill.status = "paid"
    elif bill.amount_paid > 0:
        bill.status = "partial"
    else:
        bill.status = "unpaid"

    db.commit()
    db.refresh(bill)
    return BillOut.model_validate(bill)
