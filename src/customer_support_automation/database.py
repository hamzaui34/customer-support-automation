
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from customer_support_automation.config import settings


# Select the database based on the environment
if settings.app_env == "production":
    database_url = settings.neon_database_url
else:
    database_url = settings.database_url


# Validate database configuration
if not database_url:
    raise RuntimeError("Database URL is not configured for this environment")


# Create the database engine
engine = create_engine(
    database_url,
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
