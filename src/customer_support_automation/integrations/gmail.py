
import base64
import json
import os
from pathlib import Path
from email.utils import parseaddr

from customer_support_automation.config import settings
from customer_support_automation.schemas import CustomerEmail

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build


# Project paths
PROJECT_ROOT = Path(__file__).resolve().parents[3]

CREDENTIALS_FILE = PROJECT_ROOT / "credentials.json"
TOKEN_FILE = PROJECT_ROOT / "token.json"

SCOPES = [
    "https://www.googleapis.com/auth/gmail.readonly"
]


def get_gmail_service():
    """Authenticate and return a Gmail API service."""

    creds = None
    is_production = settings.app_env == "production"
    is_headless = os.getenv(
        "GMAIL_HEADLESS", "false"
    ).lower() == "true"

    if is_production:
        encoded_token = os.getenv("GMAIL_TOKEN_JSON_B64")

        if not encoded_token:
            raise RuntimeError(
                "GMAIL_TOKEN_JSON_B64 is not configured."
            )

        token_json = base64.b64decode(encoded_token).decode("utf-8")
        token_info = json.loads(token_json)

        creds = Credentials.from_authorized_user_info(
            token_info, SCOPES
        )

    elif TOKEN_FILE.exists():
        creds = Credentials.from_authorized_user_file(
            str(TOKEN_FILE), SCOPES
        )

    # Refresh before checking validity.
    if creds and creds.expired and creds.refresh_token:
        creds.refresh(Request())

        if not is_production:
            TOKEN_FILE.write_text(
                creds.to_json(), encoding="utf-8"
            )

    if not creds or not creds.valid:

        if is_headless:
            raise RuntimeError(
                "Gmail authentication failed in Docker. "
                "Authorize Gmail locally and provide a valid token."
            )

        if is_production:
            raise RuntimeError(
                "Production Gmail credentials are invalid "
                "or cannot be refreshed."
            )

        if not CREDENTIALS_FILE.exists():
            raise FileNotFoundError(
                "credentials.json was not found in the project root."
            )

        flow = InstalledAppFlow.from_client_secrets_file(
            str(CREDENTIALS_FILE), SCOPES
        )

        creds = flow.run_local_server(port=0)

    if not is_production:
        TOKEN_FILE.write_text(
            creds.to_json(), encoding="utf-8"
        )

    return build(
        "gmail",
        "v1",
        credentials=creds
    )


def get_recent_messages(service, max_results=5, query=""):
    """Retrieve recent Gmail messages matching a search query."""

    response = service.users().messages().list(
        userId="me",
        maxResults=max_results,
        q=query
    ).execute()

    return response.get("messages", [])


def get_message_details(service, message_id):
    """Retrieve the complete details of one Gmail message."""

    return service.users().messages().get(
        userId="me",
        id=message_id,
        format="full"
    ).execute()


def extract_email_headers(message):
    """Extract email headers into a dictionary."""

    payload = message.get("payload", {})
    headers = payload.get("headers", [])

    return {
        header.get("name", "").lower(): header.get("value", "")
        for header in headers
    }


def extract_plain_text_body(message):
    """Extract and decode the plain-text body of a Gmail message."""

    payload = message.get("payload", {})

    def find_text_parts(part):
        results = []

        if part.get("mimeType") == "text/plain":
            body_data = part.get("body", {}).get("data")

            if body_data:
                results.append(body_data)

        for child in part.get("parts", []):
            results.extend(find_text_parts(child))

        return results

    encoded_parts = find_text_parts(payload)
    decoded_parts = []

    for encoded_data in encoded_parts:
        encoded_data += "=" * (-len(encoded_data) % 4)

        decoded_bytes = base64.urlsafe_b64decode(encoded_data)

        decoded_parts.append(
            decoded_bytes.decode("utf-8", errors="replace")
        )

    return "\n".join(decoded_parts)


def create_customer_email(message):
    """Convert a Gmail API message into a CustomerEmail."""

    headers = extract_email_headers(message)
    body = extract_plain_text_body(message)

    customer_message = {
        "message_id": message["id"],
        "sender": headers.get("from"),
        "recipient": headers.get("to"),
        "subject": headers.get("subject"),
        "received_at": headers.get("date"),
        "body": body
    }

    return CustomerEmail(**customer_message)


def is_processable_email(email: CustomerEmail) -> bool:
    """Check whether an email contains the minimum required information."""

    if not email.message_id.strip():
        return False

    if not email.sender or not email.sender.strip():
        return False

    if not email.body.strip():
        return False

    return True


def extract_sender_address(sender: str | None) -> str | None:
    """Extract the actual email address from a sender header."""

    if not sender:
        return None

    name, address = parseaddr(sender)

    return address or None
