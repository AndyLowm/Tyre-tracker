from sqlmodel import Session
from app.models import Account
from app.services import tyre_service as TyreService


def test_get_total_stock(session: Session, account: Account, tyre: dict):
    assert TyreService.get_total_stock(session, account.id) == 5


def test_get_total_stock_is_account_isolated(session: Session, account: Account, tyre: dict):
    assert TyreService.get_total_stock(session, account.id + 1) == 0
