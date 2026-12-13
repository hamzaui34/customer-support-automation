from types import SimpleNamespace
import customer_support_automation.main as main

def test_root(client):
    response = client.get("/")

    assert response.status_code == 200
    assert response.json()["status"] == "success"


def test_create_ticket(client):
    ticket_data = {
        "subject": "Payment issue",
        "message": "My payment was deducted but my order was not placed.",
        "email": "hamza@example.com"
    }

    response = client.post("/tickets", json=ticket_data)

    assert response.status_code == 201
    assert response.json()["subject"] == "Payment issue"
    assert response.json()["email"] == "hamza@example.com"
    assert response.json()["status"] == "open"
    assert response.json()["id"] == 1


def test_get_tickets(client):
    ticket_data = {
        "subject": "Delivery issue",
        "message": "My package has not arrived yet.",
        "email": "customer@example.com"
    }

    client.post("/tickets", json=ticket_data)

    response = client.get("/tickets")

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["subject"] == "Delivery issue"


def test_get_missing_ticket(client):
    response = client.get("/tickets/999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Ticket not found"

def test_create_ticket_invalid_data(client):
    ticket_data = {
        "subject": "Pay",
        "message": "Problem",
        "email": "not-an-email"
    }

    response = client.post("/tickets", json=ticket_data)

    assert response.status_code == 422


def test_tickets_invalid_pagination(client):
    response = client.get("/tickets?skip=-1&limit=10")

    assert response.status_code == 422


def test_update_ticket(client):
    ticket_data = {
        "subject": "Account issue",
        "message": "I cannot access my account.",
        "email": "customer@example.com"
    }

    create_response = client.post("/tickets", json=ticket_data)
    ticket_id = create_response.json()["id"]

    update_response = client.patch(
        f"/tickets/{ticket_id}",
        json={"status": "resolved"}
    )

    assert update_response.status_code == 200
    assert update_response.json()["status"] == "resolved"


def test_delete_ticket(client):
    ticket_data = {
        "subject": "Refund issue",
        "message": "I need help getting a refund.",
        "email": "customer@example.com"
    }

    create_response = client.post("/tickets", json=ticket_data)
    ticket_id = create_response.json()["id"]

    delete_response = client.delete(f"/tickets/{ticket_id}")

    assert delete_response.status_code == 204

    get_response = client.get("/tickets")

    assert get_response.status_code == 200
    assert get_response.json() == []

def test_get_existing_ticket(client):
    ticket_data = {
        "subject": "Login problem",
        "message": "I cannot log into my customer account.",
        "email": "customer@example.com"
    }

    create_response = client.post("/tickets", json=ticket_data)
    ticket_id = create_response.json()["id"]

    response = client.get(f"/tickets/{ticket_id}")

    assert response.status_code == 200
    assert response.json()["id"] == ticket_id
    assert response.json()["subject"] == "Login problem"

def test_gmail_sync_with_successful_ai(client, monkeypatch):
    # Arrange: provide a synthetic Gmail message
    monkeypatch.setattr(main, "get_gmail_service", lambda: object())

    monkeypatch.setattr(
        main,
        "get_recent_messages",
        lambda *args, **kwargs: [{"id": "test-gmail-001"}]
    )

    monkeypatch.setattr(
        main,
        "get_message_details",
        lambda *args: {}
    )

    monkeypatch.setattr(
        main,
        "create_customer_email",
        lambda details: SimpleNamespace(
            message_id="test-gmail-001",
            sender="Customer <customer@example.com>",
            subject="Support test: payment",
            body="I was charged twice for my subscription. Please refund the duplicate payment."
        )
    )

    # Arrange: provide a successful AI result
    ai_result = SimpleNamespace(
        category="billing",
        urgency="normal",
        summary="Customer requests a refund for a duplicate subscription charge.",
        confidence=0.96
    )

    monkeypatch.setattr(
        main.ticket_agent,
        "run_sync",
        lambda body: SimpleNamespace(output=ai_result)
    )

    # Act
    response = client.post("/gmail/sync")

    # Assert
    assert response.status_code == 200

    ticket = response.json()[0]

    assert ticket["email"] == "customer@example.com"
    assert ticket["ai_category"] == "billing"
    assert ticket["ai_urgency"] == "normal"
    assert ticket["ai_confidence"] == 0.96
    assert ticket["ai_summary"] == ai_result.summary

def test_gmail_sync_when_ai_fails(client, monkeypatch):
    # Arrange: provide a synthetic Gmail message
    monkeypatch.setattr(main, "get_gmail_service", lambda: object())

    monkeypatch.setattr(
        main,
        "get_recent_messages",
        lambda *args, **kwargs: [{"id": "test-gmail-002"}]
    )

    monkeypatch.setattr(
        main,
        "get_message_details",
        lambda *args: {}
    )

    monkeypatch.setattr(
        main,
        "create_customer_email",
        lambda details: SimpleNamespace(
            message_id="test-gmail-002",
            sender="Customer <customer@example.com>",
            subject="Support test: login",
            body="I cannot log into my account even though my password is correct. Please help me."
        )
    )

    # Arrange: simulate an AI failure
    def fake_ai_failure(body):
        raise RuntimeError("Simulated AI service failure")

    monkeypatch.setattr(
        main.ticket_agent,
        "run_sync",
        fake_ai_failure
    )

    # Act
    response = client.post("/gmail/sync")

    # Assert
    assert response.status_code == 200

    ticket = response.json()[0]

    assert ticket["email"] == "customer@example.com"
    assert ticket["message"].startswith("I cannot log into my account")
    assert ticket["ai_category"] is None
    assert ticket["ai_urgency"] is None
    assert ticket["ai_summary"] is None
    assert ticket["ai_confidence"] is None    