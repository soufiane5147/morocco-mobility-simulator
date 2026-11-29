def test_regions_seeded(client):
    r = client.get("/api/regions")
    assert r.status_code == 200 and len(r.json()) == 12


def test_cities_list_and_filter(client):
    cities = client.get("/api/cities").json()
    assert {c["slug"] for c in cities} == {"casablanca", "rabat", "marrakech", "tangier", "fes", "agadir"}
    cas_region = next(c["region"]["id"] for c in cities if c["slug"] == "casablanca")
    filtered = client.get("/api/cities", params={"region_id": cas_region}).json()
    assert [c["slug"] for c in filtered] == ["casablanca"]


def test_city_detail_carries_data_status(client):
    c = client.get("/api/cities/casablanca").json()
    assert c["transport_status"] == "demo"          # never presented as official
    assert c["population_status"] == "estimate"
    assert 33 < c["latitude"] < 34 and -8 < c["longitude"] < -7


def test_city_not_found(client):
    assert client.get("/api/cities/atlantis").status_code == 404


def test_health(client):
    assert client.get("/api/health").json() == {"status": "ok"}
