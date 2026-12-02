import sqlalchemy as sa
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base


class BillItem(Base):
    __tablename__ = "bill_items"

    id: Mapped[str] = mapped_column(sa.String(36), primary_key=True)
    bill_id: Mapped[str] = mapped_column(sa.String(36), sa.ForeignKey("bills.id"), nullable=False, index=True)
    item_type: Mapped[str] = mapped_column(sa.String(30), nullable=False)
    item_id: Mapped[str] = mapped_column(sa.String(36), nullable=False)
    description: Mapped[str] = mapped_column(sa.String(255), nullable=False)
    quantity: Mapped[int] = mapped_column(sa.Integer, default=1, nullable=False)
    rate: Mapped[float] = mapped_column(sa.Numeric(10, 2), nullable=False)
    amount: Mapped[float] = mapped_column(sa.Numeric(10, 2), nullable=False)
