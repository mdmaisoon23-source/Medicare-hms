import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.db.session import SessionLocal
from app.models.department import Department
from app.models.doctor import Doctor
from app.models.hospital import Hospital
from app.schemas.department import DepartmentCreate, DepartmentOut

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def _doctor_count(db: Session, hospital_id: str, name: str) -> int:
    return (
        db.query(func.count(Doctor.id))
        .filter(
            Doctor.hospital_id == hospital_id,
            func.lower(Doctor.department) == name.lower(),
        )
        .scalar()
        or 0
    )


def _to_out(db: Session, hospital_id: str, department: Department) -> DepartmentOut:
    return DepartmentOut(
        id=department.id,
        name=department.name,
        description=department.description,
        is_active=department.is_active,
        created_at=department.created_at,
        doctor_count=_doctor_count(db, hospital_id, department.name),
    )


@router.get("/", response_model=list[DepartmentOut])
def list_departments(db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")

    departments = (
        db.query(Department)
        .filter(Department.hospital_id == hospital.id)
        .order_by(Department.name)
        .all()
    )
    return [_to_out(db, hospital.id, department) for department in departments]


@router.post("/", response_model=DepartmentOut, status_code=201)
def create_department_endpoint(department_in: DepartmentCreate, db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")

    existing = (
        db.query(Department)
        .filter(
            Department.hospital_id == hospital.id,
            func.lower(Department.name) == department_in.name.lower(),
        )
        .first()
    )
    if existing:
        raise HTTPException(status_code=400, detail="Department already exists")

    department = Department(
        id=str(uuid.uuid4()),
        hospital_id=hospital.id,
        name=department_in.name,
        description=department_in.description,
        is_active=True,
    )
    db.add(department)
    db.commit()
    db.refresh(department)
    return _to_out(db, hospital.id, department)
