from pydantic import BaseModel, EmailStr, Field, ConfigDict
from datetime import datetime
from typing import Literal


class TicketCreate(BaseModel):
    subject: str = Field(min_length=5, max_length=150)
    message: str = Field(min_length=10)
    email: EmailStr

class TicketUpdate(BaseModel):
    status: Literal["open", "in_progress", "resolved", "closed"] | None = None   

class TicketResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    subject: str
    message: str
    email: EmailStr
    status: str 
    created_at: datetime   
    ai_category: str | None = None
    ai_urgency: str | None = None
    ai_summary: str | None = None
    ai_confidence: float | None = None

class CustomerEmail(BaseModel):
    message_id : str
    sender : str | None = None
    recipient : str | None = None
    subject : str | None = None
    received_at : str | None = None
    body : str= ""


from typing import Literal
from pydantic import BaseModel, Field


class TicketAIResult(BaseModel):
    category: Literal[
        "billing",
        "account_access",
        "technical_bug",
        "feature_request",
        "other"
    ]
    urgency: Literal["low", "normal", "high"]
    summary: str = Field(min_length=10, max_length=300)
    confidence: float = Field(ge=0.0, le=1.0)
