from pydantic_ai import Agent

from pydantic_ai.models.groq import GroqModel
from pydantic_ai.providers.groq import GroqProvider

from customer_support_automation.config import settings
from customer_support_automation.prompts import SYSTEM_PROMPT
from customer_support_automation.schemas import TicketAIResult


if not settings.groq_api_key:
    raise RuntimeError("GROQ_API_KEY is not configured")


provider = GroqProvider(api_key=settings.groq_api_key)

model = GroqModel(
    "openai/gpt-oss-120b",
    provider=provider
)

ticket_agent = Agent(
    model=model,
    instructions=SYSTEM_PROMPT,
    output_type=TicketAIResult
)