"""Seed script with demo data for MediCare HMS.
Creates: one hospital, one user per role, sample patients, doctors, medicines and batches.
Idempotent: safe to run multiple times.
"""
import uuid
from datetime import date, datetime, timezone
from sqlalchemy.orm import Session
from sqlalchemy import create_engine, func
from app.db.base import Base
from app.db.ensure_schema import ensure_schema
from app.core.security import get_password_hash
from app.models.hospital import Hospital
from app.models.hospital_branding import HospitalBranding
from app.models.branding_asset import BrandingAsset
from app.models.hospital_domain import HospitalDomain
from app.models.user import User
from app.models.patient import Patient
from app.models.doctor import Doctor
from app.models.department import Department
from app.models.medicine import Medicine
from app.models.medicine_batch import MedicineBatch
from app.models.supplier import Supplier
from app.models.purchase_order import PurchaseOrder
from app.models.grn import GRN
from app.models.consultation import Consultation
from app.models.appointment import Appointment
from app.models.lab_test import LabTest
from app.models.bill import Bill
from app.models.ward import Ward
from app.models.bed import Bed
from app.models.admission import Admission
from app.models.audit_log import AuditLog
from app.models.patient_visit import PatientVisit
from app.models.doctor_schedule import DoctorSchedule
from app.models.appointment_slot import AppointmentSlot
from app.models.e_prescription import EPrescription
from app.models.dispensing import Dispensing
from app.models.dispensing_item import DispensingItem
from app.models.lab_order import LabOrder
from app.models.lab_sample import LabSample
from app.models.bill_item import BillItem
from app.models.payment import Payment

DATABASE_URL = "postgresql+psycopg2://medicare:medicare@localhost:5432/medicare_hms"

engine = create_engine(DATABASE_URL)


def seed():
    Base.metadata.create_all(bind=engine)
    ensure_schema(engine)
    db = Session(engine)

    try:
        # Create hospital (idempotent)
        hospital = db.query(Hospital).filter(Hospital.code == "MCGH").first()
        if not hospital:
            hospital = Hospital(
                id=str(uuid.uuid4()),
                name="MediCare General Hospital",
                code="MCGH",
                address="123 Health Street, Medical City",
                phone="+1-555-0100",
                email="info@medicare.com",
            )
            db.add(hospital)
            db.commit()
            print(f"Created hospital: {hospital.name} ({hospital.code})")
        else:
            print(f"Hospital already exists: {hospital.name} ({hospital.code})")

        # White-label defaults: the original hospital is the fallback tenant.
        has_default = (
            db.query(Hospital)
            .filter(Hospital.is_default.is_(True))
            .first()
        )
        if not has_default:
            hospital.is_default = True
        hospital.status = "active"
        db.commit()

        branding = (
            db.query(HospitalBranding)
            .filter(HospitalBranding.hospital_id == hospital.id)
            .first()
        )
        if not branding:
            branding = HospitalBranding(
                id=str(uuid.uuid4()),
                hospital_id=hospital.id,
                app_name="MediCare HMS",
                short_name="MediCare",
                footer_text="Main hospital campus",
                primary_color=None,
                secondary_color=None,
                version=1,
            )
            db.add(branding)
            db.commit()
            print("Created branding for: MediCare HMS")
        else:
            print("Branding already exists")
        roles = [
            ("admin", "admin@medicare.com", "Admin123!", "System Administrator"),
            ("receptionist", "reception@medicare.com", "Reception123!", "Front Desk Receptionist"),
            ("doctor", "doctor@medicare.com", "Doctor123!", "Dr. Sarah Johnson"),
            ("nurse", "nurse@medicare.com", "Nurse123!", "Nurse Emily Davis"),
            ("pharmacist", "pharmacist@medicare.com", "Pharmacist123!", "Pharmacist Michael Chen"),
            ("lab_technician", "lab@medicare.com", "Lab123!", "Lab Technician Robert Wilson"),
            ("patient", "patient@medicare.com", "Patient123!", "John Doe"),
        ]

        user_ids = {}
        for role, email, password, full_name in roles:
            existing = db.query(User).filter(User.email == email).first()
            if existing:
                user_ids[role] = existing.id
                continue

            user = User(
                id=str(uuid.uuid4()),
                hospital_id=hospital.id,
                email=email,
                hashed_password=get_password_hash(password),
                full_name=full_name,
                role=role,
                is_active=True,
            )
            db.add(user)
            db.commit()
            user_ids[role] = user.id
            print(f"Created user: {email} (role: {role})")

        # Create patients - idempotent
        patient_data = [
            ("P001", "Alice", "Smith", "1985-03-15", "F", "O+", "+1-555-0101", "123 Oak Ave", "Bob Smith", "+1-555-0102", "Penicillin", "Hypertension"),
            ("P002", "Bob", "Johnson", "1978-07-22", "M", "A-", "+1-555-0103", "456 Pine Rd", "Alice Johnson", "+1-555-0104", None, "Diabetes"),
            ("P003", "Carol", "Williams", "1992-11-08", "F", "B+", "+1-555-0105", "789 Elm St", "David Williams", "+1-555-0106", "Peanuts", None),
        ]

        for uhid, first, last, dob, gender, blood, phone, address, ec_name, ec_phone, allergies, chronic in patient_data:
            existing = db.query(Patient).filter(Patient.uhid == uhid).first()
            if existing:
                continue
            patient = Patient(
                id=str(uuid.uuid4()),
                hospital_id=hospital.id,
                uhid=uhid,
                first_name=first,
                last_name=last,
                date_of_birth=date.fromisoformat(dob),
                gender=gender,
                blood_group=blood,
                phone=phone,
                address=address,
                emergency_contact_name=ec_name,
                emergency_contact_phone=ec_phone,
                allergies=allergies,
                chronic_conditions=chronic,
                is_active=True,
            )
            db.add(patient)
            db.commit()
            print(f"Created patient: {uhid} - {first} {last}")

        # Create doctors - idempotent
        doctor_user_id = user_ids.get("doctor")
        if doctor_user_id:
            existing_doctor = db.query(Doctor).filter(Doctor.user_id == doctor_user_id).first()
            if not existing_doctor:
                doctor = Doctor(
                    id=str(uuid.uuid4()),
                    user_id=doctor_user_id,
                    hospital_id=hospital.id,
                    department="General Medicine",
                    qualification="MBBS, MD",
                    consultation_fee=500.00,
                    is_active=True,
                )
                db.add(doctor)
                db.commit()
                print(f"Created doctor profile for user: {doctor_user_id}")
            else:
                print("Doctor profile already exists")

        # Create departments - idempotent
        department_names = [
            "General Medicine",
            "Cardiology",
            "Pediatrics",
            "Orthopedics",
            "Emergency",
            "Laboratory",
            "Pharmacy",
        ]
        doctor_departments = (
            db.query(Doctor.department)
            .filter(Doctor.hospital_id == hospital.id, Doctor.department.isnot(None))
            .distinct()
            .all()
        )
        for (dept_name,) in doctor_departments:
            if dept_name and dept_name.strip():
                department_names.append(dept_name.strip())

        seen_departments = set()
        for name in department_names:
            key = name.lower()
            if key in seen_departments:
                continue
            seen_departments.add(key)

            existing = db.query(Department).filter(
                Department.hospital_id == hospital.id,
                func.lower(Department.name) == key,
            ).first()
            if existing:
                continue

            department = Department(
                id=str(uuid.uuid4()),
                hospital_id=hospital.id,
                name=name,
                is_active=True,
            )
            db.add(department)
            db.commit()
            print(f"Created department: {name}")

        # Create supplier - idempotent
        existing_supplier = db.query(Supplier).filter(Supplier.name == "MediSupply Distributors").first()
        if not existing_supplier:
            supplier = Supplier(
                id=str(uuid.uuid4()),
                hospital_id=hospital.id,
                name="MediSupply Distributors",
                contact_person="James Miller",
                phone="+1-555-0200",
                email="orders@medisupply.com",
                address="789 Industrial Blvd",
                gst_number="GST123456789",
                is_active=True,
            )
            db.add(supplier)
            db.commit()
            print(f"Created supplier: {supplier.name}")
        else:
            supplier = existing_supplier
            print("Supplier already exists")

        # Create medicines - idempotent
        medicines = [
            ("Paracetamol", "Acetaminophen", "Analgesic", "500mg", "Tablet"),
            ("Amoxicillin", "Amoxicillin Trihydrate", "Antibiotic", "250mg", "Capsule"),
            ("Omeprazole", "Omeprazole", "PPI", "20mg", "Tablet"),
            ("Atorvastatin", "Atorvastatin Calcium", "Statin", "10mg", "Tablet"),
            ("Metformin", "Metformin HCl", "Antidiabetic", "500mg", "Tablet"),
        ]

        medicine_ids = {}
        for name, generic, category, strength, form in medicines:
            existing = db.query(Medicine).filter(Medicine.name == name, Medicine.hospital_id == hospital.id).first()
            if existing:
                medicine_ids[name] = existing.id
                continue
            medicine = Medicine(
                id=str(uuid.uuid4()),
                hospital_id=hospital.id,
                name=name,
                generic_name=generic,
                category=category,
                strength=strength,
                form=form,
                hsn_code="300490",
                is_active=True,
            )
            db.add(medicine)
            db.commit()
            medicine_ids[name] = medicine.id
            print(f"Created medicine: {name} ({strength} {form})")

        # Create medicine batches - idempotent
        batches = [
            ("Paracetamol", "BATCH-2026-001", "2027-12-31", 15.00, 8.00, 1000, 950),
            ("Amoxicillin", "BATCH-2026-002", "2027-06-30", 45.00, 25.00, 500, 420),
            ("Omeprazole", "BATCH-2026-003", "2028-03-15", 30.00, 15.00, 300, 280),
            ("Atorvastatin", "BATCH-2026-004", "2027-09-30", 60.00, 35.00, 200, 150),
            ("Metformin", "BATCH-2026-005", "2026-12-15", 25.00, 12.00, 400, 5),  # Low stock + expiring soon
        ]

        for med_name, batch_num, expiry, mrp, purchase, received, remaining in batches:
            med_id = medicine_ids[med_name]
            existing = db.query(MedicineBatch).filter(
                MedicineBatch.batch_number == batch_num,
                MedicineBatch.hospital_id == hospital.id,
            ).first()
            if existing:
                continue
            batch = MedicineBatch(
                id=str(uuid.uuid4()),
                medicine_id=med_id,
                hospital_id=hospital.id,
                batch_number=batch_num,
                expiry_date=date.fromisoformat(expiry),
                mrp=mrp,
                purchase_price=purchase,
                received_quantity=received,
                remaining_quantity=remaining,
                supplier_id=supplier.id,
            )
            db.add(batch)
            db.commit()
            print(f"Created batch: {batch_num} - {med_name} (remaining: {remaining})")

        print("\n✅ Seed data created successfully!")
        print("\nDemo logins:")
        for role, email, password, full_name in roles:
            print(f"  {role:15s} | {email:30s} | {password}")

    finally:
        db.close()


if __name__ == "__main__":
    seed()
