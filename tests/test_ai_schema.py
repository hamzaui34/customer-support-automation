import pytest
from pydantic import ValidationError
from customer_support_automation.schemas import TicketAIResult

def test_valid_ai_result():
    result = TicketAIResult(
        category= "account_access",
        urgency= "high",
        summary= "i can't access my account.",
        confidence= 0.87
    )

    assert result.category == "account_access" 
    assert result.urgency == "high"
    assert result.confidence == 0.87

def test_invalid_ai_urgency():
   

    with pytest.raises(ValidationError):
        result = TicketAIResult(
            category= "billing",
                urgency= "urgent",
                    summary= "i forgot to pay the bill",
                       confidence= 0.3
        )

def test_validate_ai_dictionary():
    ai_data = {
        "category": "billing",
        "urgency": "high",
        "summary": "can't pay the bill, having issues in paying the bill.",
        "confidence": 0.65
    }

    result = TicketAIResult.model_validate(ai_data)

    assert result.category == "billing"
    assert result.urgency == "high"
    assert result.confidence == 0.65

def test_invalid_ai_dictionary():
    ai_data = {
            "category": "billing",
            "urgency": "urgent",
            "summary": "can't pay the bill, having issues in paying the bill.",
            "confidence": 5
        }

    with pytest.raises(ValidationError):
        result = TicketAIResult.model_validate(ai_data)    