import json
import uuid
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models.audit_log import AuditLog


def _serialize(value):
    if value is None:
        return None
    if isinstance(value, str):
        return value
    return json.dumps(value, default=str)


def log_action(
    db: Session,
    hospital_id: str,
    action: str,
    entity_type: str,
    entity_id: str,
    user_id: str | None = None,
    old_values=None,
    new_values=None,
):
    try:
        log = AuditLog(
            id=str(uuid.uuid4()),
            hospital_id=hospital_id,
            user_id=user_id,
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
            old_values=_serialize(old_values),
            new_values=_serialize(new_values),
            created_at=datetime.now(timezone.utc),
        )
        db.add(log)
        db.commit()
    except Exception:
        try:
            db.rollback()
        except Exception:
            pass
