
import pytest

from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.engine import make_url
from sqlalchemy.orm import sessionmaker

from customer_support_automation.config import settings
from customer_support_automation.database import Base
from customer_support_automation.dependencies import get_db
from customer_support_automation.main import app
from customer_support_automation import models


# 1. Build a separate URL for the test database
if not settings.database_url:
    raise RuntimeError("DATABASE_URL is not configured")

test_database_url = make_url(settings.database_url).set(
    database="support_test_db"
)

# 2. Safety checks
if (
    test_database_url.database != "support_test_db"
    or test_database_url.host not in {"localhost", "127.0.0.1"}
):
    raise RuntimeError(
        "Tests must use the local support_test_db database"
    )

# 3. Create a separate test engine
test_engine = create_engine(
    test_database_url,
    echo=False,
    pool_pre_ping=True
)

# 4. Create a test session factory
TestingSessionLocal = sessionmaker(
    bind=test_engine,
    autoflush=False,
    autocommit=False
)


# 5. Prepare the test database once
@pytest.fixture(scope="session", autouse=True)
def prepare_test_database():
    Base.metadata.create_all(bind=test_engine)

    yield

    test_engine.dispose()


# 6. Clean test records before and after every test
@pytest.fixture(autouse=True)
def clean_test_database(prepare_test_database):
    with test_engine.begin() as connection:
        connection.execute(
            text("TRUNCATE TABLE tickets RESTART IDENTITY CASCADE")
        )

    yield

    with test_engine.begin() as connection:
        connection.execute(
            text("TRUNCATE TABLE tickets RESTART IDENTITY CASCADE")
        )


# 7. Override the database dependency for API tests
@pytest.fixture
def client(clean_test_database):
    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()
