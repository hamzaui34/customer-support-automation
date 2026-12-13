from fastapi import FastAPI, HTTPException, status, Depends, Query
import logging
from customer_support_automation.schemas import TicketCreate, TicketResponse, TicketUpdate
from customer_support_automation.agent import ticket_agent
from customer_support_automation.integrations.gmail import (
    get_gmail_service,
    get_recent_messages,
    get_message_details,
    create_customer_email,
    is_processable_email,
    extract_sender_address,
)
from sqlalchemy import select
from customer_support_automation.schemas import CustomerEmail
from sqlalchemy.orm import Session

from customer_support_automation.dependencies import get_db
from customer_support_automation.models import Ticket

logger = logging.getLogger(__name__)


app = FastAPI(
    title="Customer Support Automation API",
    description="Backend API for our AI-powered customer support system",
    version="1.0.0"
)



# 1. Define the dependency FIRST
def pagination_params(skip: int = Query(default=0, ge=0), 
                      limit: int = Query(default=10, ge=1, le=100)
                      ):
    return {
        "skip": skip,
        "limit": limit
    }


# 2. Define the endpoints AFTER the dependency

@app.get("/")
def root():
    return {
        "message": "Customer Support Automation API is running!",
        "status": "success"
    }


@app.get("/tickets", response_model=list[TicketResponse])
def get_tickets(pagination: dict = Depends(pagination_params), db:Session= Depends(get_db)):
    statement = (
        select(Ticket)
        .order_by(Ticket.created_at.desc())
        .offset(pagination["skip"])
        .limit(pagination["limit"])
    )
    tickets = db.scalars(statement).all()
    return tickets

@app.get("/tickets/{ticket_id}", response_model=TicketResponse)
def get_ticket(
    ticket_id: int,
    db: Session = Depends(get_db)
):
    ticket = db.get(Ticket, ticket_id)

    if ticket is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )

    return ticket




@app.post("/gmail/sync", response_model=list[TicketResponse])
def sync_gmail_emails(
    max_results: int = 5,
    query: str = "subject:Support test",
    db: Session = Depends(get_db)
):
    service = get_gmail_service()

    messages = get_recent_messages(
        service,
        max_results=max_results,
        query=query
    )

    new_tickets = []

    try:
        for message in messages:
            message_id = message["id"]

            # Check PostgreSQL for an already processed Gmail message
            existing_ticket = db.scalar(
                select(Ticket.id).where(
                    Ticket.gmail_message_id == message_id
                )
            )

            if existing_ticket is not None:
                continue

            details = get_message_details(service, message_id)
            customer_email = create_customer_email(details)

            if not is_processable_email(customer_email):
                continue

            sender = extract_sender_address(customer_email.sender)
            subject = (customer_email.subject or "").strip()
            body = customer_email.body.strip()

            if not sender or len(body) < 10:
                continue

            if len(subject) < 5:
                subject = "Customer support request"

            ticket_data = TicketCreate(
                subject=subject,
                message=body,
                email=sender
            )

            ai_result = None
            logger.info("AI classification started for gmail message %s", message_id)


            try:
                ai_response = ticket_agent.run_sync(body)
                ai_result = ai_response.output

                if ai_result.confidence < 0.60:
                    logger.warning("Low AI confidence for gmail message %s: %s",
                                   message_id,
                                   ai_result.confidence
                                   )
                logger.info("AI classification completed for gmail message %s", message_id)  


            except Exception:
                logger.exception(
                    "AI classification failed for Gmail message %s",
                    message_id
                )  

            new_ticket = Ticket(
                subject=ticket_data.subject,
                message=ticket_data.message,
                email=str(ticket_data.email),
                gmail_message_id=message_id,
                ai_category=ai_result.category if ai_result else None,
                ai_urgency=ai_result.urgency if ai_result else None,
                ai_summary=ai_result.summary if ai_result else None,
                ai_confidence=ai_result.confidence if ai_result else None
            )

            db.add(new_ticket)
            new_tickets.append(new_ticket)

        db.commit()

        for ticket in new_tickets:
            db.refresh(ticket)

        return new_tickets

    except Exception:
        db.rollback()
        raise


@app.post("/tickets", response_model=TicketResponse, status_code=status.HTTP_201_CREATED)
def create_ticket(ticket: TicketCreate, db:Session = Depends(get_db)):
    new_ticket = Ticket(
        subject = ticket.subject,
        message = ticket.message,
        email = str(ticket.email)
    )
    db.add(new_ticket)
    db.commit()
    db.refresh(new_ticket)


    return new_ticket



@app.get("/gmail/emails", response_model=list[CustomerEmail])
def get_gmail_emails(
    max_results: int = 5,
    query: str = "subject:Support test"
):
    try:
        logger.info("Starting Gmail email retrieval")

        service = get_gmail_service()

        logger.info("Gmail authentication successful")

        messages = get_recent_messages(
            service,
            max_results=max_results,
            query=query
        )

        customer_emails = []

        for message in messages:
            details = get_message_details(service, message["id"])
            customer_email = create_customer_email(details)

            if is_processable_email(customer_email):
                customer_emails.append(customer_email)

        return customer_emails

    except Exception:
        logger.exception("Gmail email retrieval failed")
        raise


@app.patch("/tickets/{ticket_id}", response_model=TicketResponse)
def update_ticket(
    ticket_id: int,
    ticket_data: TicketUpdate,
    db:Session = Depends(get_db)
):
    ticket = db.get(Ticket, ticket_id)

    if ticket is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )
    if ticket_data.status is not None:
        ticket.status = ticket_data.status

    db.commit()
    db.refresh(ticket)

    return ticket    

@app.delete("/tickets/{ticket_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_ticket(ticket_id: int,
                  db:Session = Depends(get_db)
                  ):
    ticket= db.get(Ticket, ticket_id)

    if ticket is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail= "Ticket not found"
        )
    db.delete(ticket)
    db.commit()

    return None