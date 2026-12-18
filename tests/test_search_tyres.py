from fastapi.testclient import TestClient

URL = "/api/tyre/search-tyres"


def test_search_returns_matching_tyre_with_id(client: TestClient, tyre: dict):
    res = client.get(
        URL,
        params={"make": tyre["make"], "model": tyre["model"], "width": tyre["width"]},
    )
    assert res.status_code == 200
    tyre_list = res.json()
    assert len(tyre_list) == 1
    assert tyre_list[0]["tyre_id"] == tyre["tyre_id"]
    assert tyre_list[0]["make"] == "michelin"
    assert tyre_list[0]["cost_price"] == "50.00"


def test_search_normalises_input(client: TestClient, tyre: dict):
    res = client.get(URL, params={"make": " Michelin "})
    assert res.status_code == 200
    assert res.json()[0]["tyre_id"] == tyre["tyre_id"]


def test_search_with_no_filters_is_400(client: TestClient, tyre: dict):
    res = client.get(URL)
    assert res.status_code == 400


def test_search_with_no_match_is_404(client: TestClient, tyre: dict):
    res = client.get(URL, params={"make": "pirelli"})
    assert res.status_code == 404
