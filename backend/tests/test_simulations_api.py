import pytest

PARAMS = {"n_buses": 100, "daily_km_per_bus": 200, "operating_days_per_year": 300}


def body(**extra):
    return {"name": "Test run", "params": PARAMS, **extra}


@pytest.fixture()
def other_headers(client):
    r = client.post("/api/auth/register", json={
        "email": "bob@example.com", "full_name": "Bob", "password": "bobs-password-1",
    })
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_endpoints_require_auth(client):
    assert client.post("/api/simulations/run", json={"params": PARAMS}).status_code == 401
    assert client.post("/api/simulations", json=body()).status_code == 401
    assert client.get("/api/simulations").status_code == 401
    assert client.get("/api/simulations/stats").status_code == 401
    assert client.get("/api/simulations/1").status_code == 401
    assert client.delete("/api/simulations/1").status_code == 401


def test_run_without_saving(client, auth_headers):
    r = client.post("/api/simulations/run", json={"params": PARAMS}, headers=auth_headers)
    assert r.status_code == 200
    data = r.json()
    assert set(data["results"]) == {"S0", "S1", "S2"}
    assert data["results"]["S0"]["co2_tonnes_per_year"] == pytest.approx(6432.0)
    assert data["results"]["S2"]["investment_mad"] == pytest.approx(266_000_000)
    assert len(data["comparisons"]) == 3
    assert client.get("/api/simulations/stats", headers=auth_headers).json()["total_simulations"] == 0


def test_run_with_custom_scenario(client, auth_headers):
    r = client.post("/api/simulations/run", headers=auth_headers,
                    json={"params": PARAMS, "custom_electric_share": 0.5})
    data = r.json()
    assert data["results"]["custom"]["electric_buses"] == 50
    assert data["scenario_shares"]["custom"] == 0.5
    assert len(data["comparisons"]) == 4


def test_create_get_list_stats(client, auth_headers):
    city = client.get("/api/cities/casablanca").json()
    r = client.post("/api/simulations", json=body(city_id=city["id"]), headers=auth_headers)
    assert r.status_code == 201
    sim = r.json()
    assert sim["city"]["slug"] == "casablanca"
    assert sim["params"]["n_buses"] == 100
    assert sim["scenario_shares"] == {"S0": 0.0, "S1": 0.3, "S2": 0.7}
    assert {k: v["electric_buses"] for k, v in sim["results"].items()} == {"S0": 0, "S1": 30, "S2": 70}
    assert next(s for s in sim["scenarios"] if s["scenario"] == "S2")["electrification_rate"] == pytest.approx(0.7)

    assert client.get(f"/api/simulations/{sim['id']}", headers=auth_headers).json() == sim

    listing = client.get("/api/simulations", headers=auth_headers).json()
    assert [s["id"] for s in listing] == [sim["id"]]

    stats = client.get("/api/simulations/stats", headers=auth_headers).json()
    assert stats["total_simulations"] == 1 and stats["latest"]["id"] == sim["id"]


def test_validation_errors(client, auth_headers):
    h = auth_headers
    assert client.post("/api/simulations", json=body(custom_electric_share=1.5), headers=h).status_code == 422
    assert client.post("/api/simulations", json=body(scenario_shares={"S1": 0.9, "S2": 0.5}),
                       headers=h).status_code == 422                       # S1 > S2
    assert client.post("/api/simulations", json=body(scenario_shares={"S9": 0.5}),
                       headers=h).status_code == 422                       # unknown scenario
    assert client.post("/api/simulations", json={"name": "", "params": PARAMS}, headers=h).status_code == 422
    assert client.post("/api/simulations", json=body(city_id=9999), headers=h).status_code == 404


def test_share_override_saved(client, auth_headers):
    r = client.post("/api/simulations", headers=auth_headers,
                    json=body(scenario_shares={"S1": 0.1, "S2": 0.2}))
    sim = r.json()
    assert sim["results"]["S1"]["electric_buses"] == 10
    assert sim["results"]["S2"]["electric_buses"] == 20


def test_ownership_isolation(client, auth_headers, other_headers):
    sim_id = client.post("/api/simulations", json=body(), headers=auth_headers).json()["id"]
    assert client.get(f"/api/simulations/{sim_id}", headers=other_headers).status_code == 404
    assert client.delete(f"/api/simulations/{sim_id}", headers=other_headers).status_code == 404
    assert client.get("/api/simulations", headers=other_headers).json() == []
    assert client.get(f"/api/simulations/{sim_id}", headers=auth_headers).status_code == 200


def test_delete(client, auth_headers):
    sim_id = client.post("/api/simulations", json=body(), headers=auth_headers).json()["id"]
    assert client.delete(f"/api/simulations/{sim_id}", headers=auth_headers).status_code == 204
    assert client.get(f"/api/simulations/{sim_id}", headers=auth_headers).status_code == 404
    assert client.delete(f"/api/simulations/{sim_id}", headers=auth_headers).status_code == 404


def test_compare_saved_simulations(client, auth_headers, other_headers):
    a = client.post("/api/simulations", json=body(name="A"), headers=auth_headers).json()
    b = client.post("/api/simulations", headers=auth_headers, json={
        "name": "B", "params": {**PARAMS, "electricity_price_mad_per_kwh": 0.8}}).json()

    r = client.post("/api/simulations/compare", headers=auth_headers, json={"items": [
        {"simulation_id": a["id"], "scenario": "S0"},
        {"simulation_id": b["id"], "scenario": "S2"},
    ]})
    assert r.status_code == 200
    data = r.json()
    assert len(data["items"]) == 2 and len(data["comparisons"]) == 1
    assert data["comparisons"][0]["co2_reduction_pct"] > 0
    assert data["comparisons"][0]["a"].endswith("A · S0")

    missing_scenario = client.post("/api/simulations/compare", headers=auth_headers, json={"items": [
        {"simulation_id": a["id"], "scenario": "S0"},
        {"simulation_id": b["id"], "scenario": "custom"},
    ]})
    assert missing_scenario.status_code == 422

    foreign = client.post("/api/simulations/compare", headers=other_headers, json={"items": [
        {"simulation_id": a["id"], "scenario": "S0"},
        {"simulation_id": b["id"], "scenario": "S2"},
    ]})
    assert foreign.status_code == 404

    too_few = client.post("/api/simulations/compare", headers=auth_headers,
                          json={"items": [{"simulation_id": a["id"], "scenario": "S0"}]})
    assert too_few.status_code == 422
