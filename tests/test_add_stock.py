from fastapi.testclient import TestClient
from decimal import Decimal

def test_add_new_stock_update_total(client: TestClient, tyre: dict):
    payload = {
        "location_amount":{
            "unit": 4
        },
        "cost_price": 10.00
    }
    res = client.patch(url=f"/api/tyre/add-stock/{tyre["tyre_id"]}", json=payload)
    assert res.status_code == 202
    assert res.json()["total_stock"] == 9
    assert Decimal(res.json()["cost_price"]) == Decimal("32.22")

def test_add_stock_to_new_location_updates_total(client: TestClient, tyre: dict):
    res = client.patch(
        f"/api/tyre/add-stock/{tyre['tyre_id']}",
        json={"location_amount": {"garage": 2}, "cost_price": 50.00},
    )
    assert res.status_code == 202
    assert res.json()["total_stock"] == 7  