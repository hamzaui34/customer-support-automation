import json
import os

from customer_support_automation.config import settings
import base64
from pathlib import Path
from customer_support_automation.schemas import CustomerEmail
from email.utils import parseaddr

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build


# Find the project root directory
PROJECT_ROOT = Path(__file__).resolve().parents[3]

# OAuth files
CREDENTIALS_FILE = PROJECT_ROOT / "credentials.json"
TOKEN_FILE = PROJECT_ROOT / "token.json"

# Request read-only Gmail access
SCOPES = [
    "https://www.googleapis.com/auth/gmail.readonly"
]



def get_gmail_service():
    """Authenticate and return a Gmail API service."""

    creds = None

    if settings.app_env == "production":
        # Load credentials from Vercel environment variables
        encoded_token = os.getenv("GMAIL_TOKEN_JSON_B64")

        if not encoded_token:
            raise RuntimeError(
                "GMAIL_TOKEN_JSON_B64 is not configured."
            )

        token_json = base64.b64decode(encoded_token).decode("utf-8")
        token_info = json.loads(token_json)

        creds = Credentials.from_authorized_user_info(
            token_info,
            SCOPES
        )

    else:
        # Keep the existing local authentication workflow
        if not CREDENTIALS_FILE.exists():
            raise FileNotFoundError(
                "credentials.json was not found in the project root."
            )

        if TOKEN_FILE.exists():
            creds = Credentials.from_authorized_user_file(
                str(TOKEN_FILE),
                SCOPES
            )

        if not creds or not creds.valid:
            flow = InstalledAppFlow.from_client_secrets_file(
                str(CREDENTIALS_FILE),
                SCOPES
            )

            creds = flow.run_local_server(port=0)

    # Refresh expired credentials
    if creds.expired and creds.refresh_token:
        creds.refresh(Request())

    elif not creds.valid:
        raise RuntimeError(
            "Gmail credentials are invalid or cannot be refreshed."
        )

    # Save token only during local development
    if settings.app_env != "production":
        TOKEN_FILE.write_text(
            creds.to_json(),
            encoding="utf-8"
        )

    service = build(
        "gmail",
        "v1",
        credentials=creds
    )

    return service



def get_recent_messages(service, max_results=5, query=None):
    """Retrieve recent Gmail messages, optionally using a search query."""

    response = service.users().messages().list(
        userId="me",
        maxResults=max_results,
        q=query
    ).execute()

    messages = response.get("messages", [])

    return messages


def get_message_details(service, message_id):
    """Retrieve the full details of one Gmail message."""

    message = service.users().messages().get(
        userId="me",
        id=message_id,
        format="full"
    ).execute()

    return message


def extract_email_headers(message):
    """Extract important email headers."""

    headers = message.get("payload", {}).get("headers", [])

    email_data = {}

    for header in headers:
        name = header["name"].lower()
        value = header["value"]

        if name in ["from", "to", "subject", "date"]:
            email_data[name] = value

    return email_data


def extract_plain_text_body(message):
    """Extract and decode the plain-text body of a Gmail message."""

    payload = message.get("payload", {})

    def find_text_parts(part):
        """Recursively find plain-text MIME parts."""

        results = []

        mime_type = part.get("mimeType", "")

        if mime_type == "text/plain":
            body_data = part.get("body", {}).get("data")

            if body_data:
                results.append(body_data)

        # Check nested MIME parts
        for child in part.get("parts", []):
            results.extend(find_text_parts(child))

        return results

    encoded_parts = find_text_parts(payload)

    decoded_parts = []

    for encoded_data in encoded_parts:
        # Add missing Base64 padding if necessary
        encoded_data += "=" * (-len(encoded_data) % 4)

        decoded_bytes = base64.urlsafe_b64decode(encoded_data)

        decoded_text = decoded_bytes.decode(
            "utf-8",
            errors="replace"
        )

        decoded_parts.append(decoded_text)

    return "\n".join(decoded_parts)

def create_customer_email(message):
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