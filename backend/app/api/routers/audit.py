from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import SessionLocal
from app.models.audit_log import AuditLog
from app.models.hospital import Hospital
from app.schemas.audit import AuditLogOut

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/logs/", response_model=list[AuditLogOut])
def list_audit_logs(db: Session = Depends(get_db)):
    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")
    return (
        db.query(AuditLog)
        .filter(AuditLog.hospital_id == hospital.id)
        .order_by(AuditLog.created_at.desc())
        .limit(200)
        .all()
    )
