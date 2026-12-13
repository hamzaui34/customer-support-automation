# Customer Support Automation

An AI-powered customer support backend built with Python, FastAPI, PostgreSQL, and Pydantic AI. It receives customer support tickets, integrates with Gmail, and uses an LLM to classify and summarize customer issues.

## Features

- **Ticket Management:** Create, retrieve, update, and delete customer support tickets.
- **Gmail Integration:** Retrieve customer emails and synchronize them into the ticket database.
- **AI Classification:** Automatically classify tickets into categories such as billing, account access, technical bugs, and feature requests.
- **Urgency Detection:** Identify the urgency of customer issues.
- **AI Summaries:** Generate concise summaries of customer messages.
- **Structured AI Output:** Validate AI results using Pydantic models.
- **PostgreSQL Database:** Persist tickets and AI-generated information.
- **Database Migrations:** Manage database schema changes with Alembic.
- **Docker Support:** Run the application and PostgreSQL using Docker Compose.
- **Automated Tests:** Verify application functionality using pytest.

## Technology Stack

- Python
- FastAPI
- PostgreSQL
- SQLAlchemy
- Alembic
- Pydantic and Pydantic AI
- Groq API (`openai/gpt-oss-120b`)
- Google Gmail API
- Docker and Docker Compose
- uv
- pytest

## Project Structure

```text
customer-support-automation/
├── alembic/                         # Database migrations
├── src/
│   └── customer_support_automation/
│       ├── integrations/             # External integrations
│       ├── router/                   # API routes
│       ├── agent.py                  # AI agent
│       ├── config.py                 # Application settings
│       ├── database.py               # Database configuration
│       ├── dependencies.py           # Shared dependencies
│       ├── main.py                   # FastAPI application
│       ├── models.py                 # Database models
│       ├── prompts.py                # AI instructions
│       └── schemas.py                # Pydantic schemas
├── tests/                            # Automated tests
├── .env.example                      # Environment variable template
├── alembic.ini                       # Alembic configuration
├── docker-compose.yml                # Local Docker services
├── Dockerfile                        # API container image
├── pyproject.toml                    # Project dependencies
└── uv.lock                           # Locked dependencies
```

## Prerequisites

- Python 3.13 or later
- uv
- Docker Desktop
- A PostgreSQL database
- A Groq API key
- Google Cloud OAuth credentials for Gmail integration

## Environment Configuration

Create a `.env` file in the project root using `.env.example` as a template.

Configure the following variables:

| Variable | Description |
|---|---|
| `APP_NAME` | Application name |
| `DEBUG` | Enable or disable debugging |
| `GROQ_API_KEY` | Groq API key |
| `DATABASE_URL` | PostgreSQL connection URL |

Never commit `.env`, Google OAuth credentials, or access tokens to GitHub.

## Run with Docker

Build and start the application and database:

```bash
docker compose up -d --build
```

Check the running containers:

```bash
docker compose ps
```

View API documentation:

```text
http://localhost:8000/docs
```

## Run Locally

Install dependencies:

```bash
uv sync
```

Start the FastAPI application:

```bash
uv run python -m uvicorn customer_support_automation.main:app --reload
```

## Database Migrations

Check the current database migration:

```bash
uv run python -m alembic current
```

Apply migrations:

```bash
uv run python -m alembic upgrade head
```

## Run Tests

```bash
uv run python -m pytest
```

## AI Classification

The AI agent analyzes incoming customer messages and produces structured results, including:

- Category
- Urgency
- Summary
- Confidence score

The supported ticket categories include billing, account access, technical bugs, feature requests, and other.

## API Documentation

FastAPI automatically generates interactive API documentation.

Once the application is running, visit:

```text
http://localhost:8000/docs
```

## Project Status

The backend API, database integration, Gmail integration, AI classification, automated tests, and local Docker setup have been implemented.

Cloud deployment and the frontend dashboard are planned next.

## Author

Muhammad Hamza

GitHub: [hamzaui34](https://github.com/hamzaui34)
```

