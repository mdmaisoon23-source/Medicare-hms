from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.models.user import User
from app.models.hospital import Hospital
from app.core.security import get_password_hash
from app.schemas.user import UserCreate, UserOut, UserUpdate
from app.services.audit import log_action

router = APIRouter()

VALID_ROLES = {
    "admin",
    "receptionist",
    "doctor",
    "nurse",
    "pharmacist",
    "lab_technician",
    "patient",
}


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/", response_model=UserOut)
def create_user(user_in: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == user_in.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
    if not hospital:
        raise HTTPException(status_code=400, detail="No active hospital found")

    user = User(
        id=user_in.email.replace("@", "_").replace(".", "_") + "_" + str(hash(user_in.email))[:8],
        email=user_in.email,
        hashed_password=get_password_hash(user_in.password),
        full_name=user_in.full_name,
        role=user_in.role,
        phone=user_in.phone,
        hospital_id=hospital.id,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    log_action(db, hospital.id, "create", "user", user.id, new_values=UserOut.model_validate(user).model_dump())
    return user


@router.get("/", response_model=list[UserOut])
def list_users(db: Session = Depends(get_db)):
    return db.query(User).filter(User.deleted_at.is_(None)).all()


@router.get("/{user_id}", response_model=UserOut)
def get_user(user_id: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(
        User.id == user_id,
        User.deleted_at.is_(None),
    ).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.patch("/{user_id}", response_model=UserOut)
def update_user(user_id: str, user_in: UserUpdate, db: Session = Depends(get_db)):
    user = db.query(User).filter(
        User.id == user_id,
        User.deleted_at.is_(None),
    ).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    updates = user_in.model_dump(exclude_unset=True)
    if "role" in updates and updates["role"] not in VALID_ROLES:
        raise HTTPException(status_code=400, detail="Invalid role")

    if "email" in updates and updates["email"] != user.email:
        existing = db.query(User).filter(
            User.email == updates["email"],
            User.id != user.id,
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")

    old_values = UserOut.model_validate(user).model_dump()

    for field, value in updates.items():
        setattr(user, field, value)

    db.commit()
    db.refresh(user)

    new_values = UserOut.model_validate(user).model_dump()
    log_action(db, user.hospital_id, "update", "user", user.id, old_values=old_values, new_values=new_values)
    return user
