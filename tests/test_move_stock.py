import pytest
from fastapi.testclient import TestClient


def test_move_stock_between_locations(client: TestClient, tyre: dict):
    res = client.patch(
        f'/api/tyre/move-stock/{tyre["tyre_id"]}',
        json={"from_loc": "van", "to_loc": "unit", "amount": 3},
    )
    assert res.status_code == 200
    assert res.json()["stock_locations"] == {"unit": 4, "van": 1}


@pytest.mark.parametrize("amount", [-3, 0])
def test_move_non_positive_amount_rejected(client: TestClient, tyre: dict, amount: int):
    res = client.patch(
        f'/api/tyre/move-stock/{tyre["tyre_id"]}',
        json={"from_loc": "unit", "to_loc": "van", "amount": amount},
    )
    assert res.status_code == 422

    check = client.get(f'/api/tyre/check-stock/{tyre["tyre_id"]}').json()
    assert check["stock_locations"] == {"unit": 1, "van": 4}
