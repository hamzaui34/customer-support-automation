
from datetime import datetime

from sqlalchemy import (
    Integer,
    String,
    Text,
    DateTime,
    Identity,
    CheckConstraint,
    text,
    Float
)
from sqlalchemy import UniqueConstraint

from sqlalchemy.orm import Mapped, mapped_column

from customer_support_automation.database import Base


class Ticket(Base):
    __tablename__ = "tickets"

    __table_args__ = (
        CheckConstraint(
            "status IN ('open', 'in_progress', 'resolved', 'closed')",
            name="valid_ticket_status"
        ),
        UniqueConstraint(
        "gmail_message_id",
        name="uq_tickets_gmail_message_id"
    ),
)
    

    id: Mapped[int] = mapped_column(
        Integer,
        Identity(always=True),
        primary_key=True
    )

    subject: Mapped[str] = mapped_column(
        String(150),
        nullable=False
    )

    message: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    email: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    status: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        server_default=text("'open'")
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP")
    )

    gmail_message_id: Mapped[str | None] = mapped_column(
       String(255),
       nullable=True,
    )

    ai_category: Mapped[str | None] = mapped_column(
        String(20),
        nullable=True
    )
    ai_urgency: Mapped[str | None] = mapped_column(
        String(6),
        nullable=True
    )
    ai_summary: Mapped[str | None] = mapped_column(
    Text,
    nullable=True
)
    ai_confidence: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )
