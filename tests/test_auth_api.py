from fastapi.testclient import TestClient
from sqlmodel import Session, select
from app.models import Account, User

PASSWORD = "correct-horse-1"


def signup(client: TestClient, username: str = "andy", password: str = PASSWORD, confirm: str | None = None):
    return client.post("/api/auth/signup", json={
        "username": username,
        "password": password,
        "confirm_password": password if confirm is None else confirm,
    })


# --------------------------------------------------------------
# SIGNUP -------------------------------------------------------
# --------------------------------------------------------------

def test_signup_creates_account_and_sets_cookie(anon_client: TestClient):
    res = signup(anon_client, username="  Andy ")
    assert res.status_code == 201
    assert res.json() == {"username": "andy"}
    assert "access_token" in res.cookies


def test_signup_username_taken(anon_client: TestClient):
    assert signup(anon_client).status_code == 201
    anon_client.cookies.clear()
    res = signup(anon_client, username="ANDY")
    assert res.status_code == 400
    assert res.json()["detail"] == "Sign up failed, try a different username"
    assert "access_token" not in res.cookies


def test_signup_passwords_do_not_match(anon_client: TestClient):
    res = signup(anon_client, confirm="something-else-1")
    assert res.status_code == 400
    assert res.json()["detail"] == "Passwords do not match"


def test_signup_password_too_short(anon_client: TestClient):
    res = signup(anon_client, password="short")
    assert res.status_code == 422


# --------------------------------------------------------------
# LOGIN --------------------------------------------------------
# --------------------------------------------------------------

def test_login_success_sets_cookie(anon_client: TestClient):
    signup(anon_client)
    anon_client.cookies.clear()
    res = anon_client.post("/api/auth/login", json={"username": "Andy", "password": PASSWORD})
    assert res.status_code == 200
    assert res.json() == {"username": "andy"}
    assert "access_token" in res.cookies


def test_login_wrong_password(anon_client: TestClient):
    signup(anon_client)
    anon_client.cookies.clear()
    res = anon_client.post("/api/auth/login", json={"username": "andy", "password": "wrong-pass-1"})
    assert res.status_code == 401
    assert res.json()["detail"] == "Invalid username or password"
    assert "access_token" not in res.cookies


def test_login_unknown_user_same_error(anon_client: TestClient):
    res = anon_client.post("/api/auth/login", json={"username": "nobody", "password": PASSWORD})
    assert res.status_code == 401
    assert res.json()["detail"] == "Invalid username or password"


# --------------------------------------------------------------
# ME / LOGOUT --------------------------------------------------
# --------------------------------------------------------------

def test_me_without_cookie(anon_client: TestClient):
    assert anon_client.get("/api/auth/me").status_code == 401


def test_me_after_signup(anon_client: TestClient):
    signup(anon_client)
    res = anon_client.get("/api/auth/me")
    assert res.status_code == 200
    assert res.json() == {"username": "andy"}


def test_me_when_account_and_user_ids_differ(anon_client: TestClient, session: Session):
    # an account with no user pushes the account sequence ahead of the user one
    session.add(Account(acc_name="no-user"))
    session.commit()
    signup(anon_client)
    user = session.exec(select(User).where(User.username == "andy")).one()
    assert user.id != user.acc_id

    res = anon_client.get("/api/auth/me")
    assert res.status_code == 200
    assert res.json() == {"username": "andy"}


def test_logout_clears_cookie(anon_client: TestClient):
    signup(anon_client)
    res = anon_client.post("/api/auth/logout")
    assert res.status_code == 204
    assert "access_token" not in anon_client.cookies
    assert anon_client.get("/api/auth/me").status_code == 401
