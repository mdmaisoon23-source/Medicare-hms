import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base


class MedicineBatch(Base):
    __tablename__ = "medicine_batches"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True)
    medicine_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("medicines.id"), nullable=False, index=True)
    hospital_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("hospitals.id"), nullable=False, index=True)
    batch_number: Mapped[str] = mapped_column(sa.String(100), nullable=False)
    expiry_date: Mapped[sa.Date] = mapped_column(sa.Date, nullable=False, index=True)
    mrp: Mapped[float] = mapped_column(sa.Numeric(10, 2), nullable=False)
    purchase_price: Mapped[float] = mapped_column(sa.Numeric(10, 2), nullable=False)
    received_quantity: Mapped[int] = mapped_column(sa.Integer, nullable=False)
    remaining_quantity: Mapped[int] = mapped_column(sa.Integer, nullable=False)
    supplier_id: Mapped[str | None] = mapped_column(sa.String(36), sa.ForeignKey("suppliers.id"), nullable=True, index=True)
    grn_id: Mapped[str | None] = mapped_column(sa.String(36), sa.ForeignKey("grn.id"), nullable=True, index=True)
    created_at: Mapped[sa.DateTime] = mapped_column(sa.DateTime(timezone=True), server_default=sa.func.now())
    updated_at: Mapped[sa.DateTime | None] = mapped_column(sa.DateTime(timezone=True), onupdate=sa.func.now())

    __table_args__ = (
        sa.Index("idx_medicine_batches_hospital_medicine", "hospital_id", "medicine_id"),
    )
