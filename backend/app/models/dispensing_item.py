import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base


class DispensingItem(Base):
    __tablename__ = "dispensing_items"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True)
    dispensing_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("dispensings.id"), nullable=False, index=True)
    medicine_batch_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("medicine_batches.id"), nullable=False, index=True)
    quantity: Mapped[int] = mapped_column(sa.Integer, nullable=False)
    rate: Mapped[float] = mapped_column(sa.Numeric(10, 2), nullable=False)
    amount: Mapped[float] = mapped_column(sa.Numeric(10, 2), nullable=False)
