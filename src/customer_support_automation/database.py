
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from customer_support_automation.config import settings


# Validate database configuration
if not settings.database_url:
    raise RuntimeError("DATABASE_URL is not configured")


# Create the database engine
engine = create_engine(
    settings.database_url,
    echo=settings.debug,
    pool_pre_ping=True
)


# Create a session factory
SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False
)


# Base class for all ORM models
class Base(DeclarativeBase):
    pass
