import pytest
from sqlmodel import SQLModel, create_engine, Session
from fastapi.testclient import TestClient
from app.main import app
from app.dependencies.database import get_session
from app.dependencies.auth_flow import get_acc_id
from collections.abc import Iterator
from testcontainers.community.postgres import PostgresContainer
from app.models import Account

@pytest.fixture(scope="session")
def pg_url():
    with PostgresContainer("postgres:17", driver="psycopg") as pg:
        yield pg.get_connection_url()

@pytest.fixture(scope="session")
def db_engine(pg_url):
        engine = create_engine(pg_url)
        SQLModel.metadata.create_all(engine)
        yield engine
        engine.dispose()

@pytest.fixture
def session(db_engine):
    with db_engine.connect() as conn:
         outer = conn.begin()

         with Session(bind=conn, join_transaction_mode="create_savepoint") as s:
              yield s
         outer.rollback()

@pytest.fixture
def account(session: Session) -> Account:
    acc = Account(acc_name="test-account")
    session.add(acc)
    session.commit()
    return acc

@pytest.fixture
def client(session: Session, account: Account)-> Iterator[TestClient]:
    app.dependency_overrides[get_session] = lambda: session
    acc_id = account.id
    app.dependency_overrides[get_acc_id] = lambda: acc_id
    yield TestClient(app)
    app.dependency_overrides.clear()

@pytest.fixture
def anon_client(session: Session) -> Iterator[TestClient]:
    """
    A client with real auth: only the session is overridden, so get_acc_id
    reads the cookie. https so a secure cookie is sent back on later requests.
    """
    app.dependency_overrides[get_session] = lambda: session
    yield TestClient(app, base_url="https://testserver")
    app.dependency_overrides.clear()

TYRE  = {
    "make": "michelin", "model": "pilot",
    "width": 205, "aspect_ratio": 55, "rim": 16, "speed_rating": "v",
    "cost_price": 50,
    "location_stock": {"unit": 1, "van": 4},
}
@pytest.fixture
def tyre(client: TestClient) -> dict:
    """ A tyre already in the db with 1 in unit and 4 in van """
    res = client.post(url="/api/tyre/add-tyre", json=TYRE)
    assert res.status_code == 201
    return res.json()