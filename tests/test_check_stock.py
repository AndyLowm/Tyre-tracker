from fastapi.testclient import TestClient


def test_check_stock_returns_tyre_details_and_stock(client: TestClient, tyre: dict):
    res = client.get(f"/api/tyre/check-stock/{tyre['tyre_id']}")
    assert res.status_code == 200

    data = res.json()
    for field in ("make", "model", "width", "aspect_ratio", "rim", "speed_rating"):
        assert data[field] == tyre[field]
    assert data["stock_locations"] == {"unit": 1, "van": 4}
    assert data["total_stock"] == 5


def test_check_stock_unknown_tyre(client: TestClient):
    res = client.get("/api/tyre/check-stock/999999")
    assert res.status_code == 404
