from fastapi.testclient import TestClient

def test_tyre_already_exists(client: TestClient, tyre: dict):
    tyre["cost_price"] = 24.5
    tyre["location_stock"] = {"unit" : 10}
    res = client.post("/api/tyre/add-tyre", json=tyre )
    assert res.status_code == 201
    created_tyre = res.json()
    assert tyre["tyre_id"] == created_tyre["tyre_id"]
    assert created_tyre["stock_total"] == 15
    assert created_tyre["cost_price"] == "33.00"

