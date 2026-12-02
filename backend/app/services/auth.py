from sqlalchemy.orm import Session
from app.models.user import User
from app.models.hospital import Hospital
from app.core.security import get_password_hash, verify_password, create_access_token
from app.schemas.auth import UserRegister, UserLogin, Token, UserOut


def register_user(db: Session, user_in: UserRegister) -> User:
    """Register a new user. Returns the created User."""
    existing = db.query(User).filter(User.email == user_in.email).first()
    if existing:
        raise ValueError("Email already registered")

    hospital = db.query(Hospital).filter(Hospital.id == user_in.hospital_id).first() if hasattr(user_in, 'hospital_id') else None
    # If no hospital specified, use default or first active hospital
    if not hospital:
        hospital = db.query(Hospital).filter(Hospital.is_active == True).first()
        if not hospital:
            raise ValueError("No active hospital found")

    hashed = get_password_hash(user_in.password)
    user = User(
        id=user_in.email.replace("@", "_").replace(".", "_") + "_" + str(hash(user_in.email))[:8],
        email=user_in.email,
        hashed_password=hashed,
        full_name=user_in.full_name,
        role=user_in.role,
        phone=user_in.phone,
        hospital_id=hospital.id,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def authenticate_user(db: Session, email: str, password: str) -> User | None:
    """Verify credentials and return the User if valid."""
    user = db.query(User).filter(User.email == email.lower(), User.is_active == True).first()
    if not user:
        return None
    if not verify_password(password, user.hashed_password):
        return None
    return user


def create_token_for_user(user: User) -> Token:
    """Create a JWT access token for the user."""
    access_token = create_access_token(
        data={
            "sub": user.id,
            "email": user.email,
            "role": user.role,
            "hospital_id": user.hospital_id,
        }
    )
    return Token(access_token=access_token)


def get_user_out(user: User, hospital_name: str | None = None) -> UserOut:
    return UserOut(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=user.role,
        hospital_id=user.hospital_id,
        hospital_name=hospital_name,
        is_active=user.is_active,
    )
