def test_register_returns_token_and_user(client):
    r = client.post("/api/auth/register", json={
        "email": "Ali@Example.com", "full_name": "Ali", "password": "correct-horse-1",
    })
    assert r.status_code == 201
    body = r.json()
    assert body["token_type"] == "bearer" and body["access_token"]
    assert body["user"]["email"] == "ali@example.com"      # normalised to lowercase
    assert "hashed_password" not in body["user"]


def test_register_duplicate_email(client, auth_headers):
    r = client.post("/api/auth/register", json={
        "email": "ali@example.com", "full_name": "Other", "password": "another-pass-1",
    })
    assert r.status_code == 409


def test_register_validation(client):
    assert client.post("/api/auth/register", json={
        "email": "not-an-email", "full_name": "A", "password": "longenough1"}).status_code == 422
    assert client.post("/api/auth/register", json={
        "email": "a@b.com", "full_name": "A", "password": "short"}).status_code == 422


def test_login_ok_and_wrong_password(client, auth_headers):
    ok = client.post("/api/auth/login", json={"email": "ali@example.com", "password": "correct-horse-1"})
    assert ok.status_code == 200 and ok.json()["access_token"]
    bad = client.post("/api/auth/login", json={"email": "ali@example.com", "password": "wrong-password"})
    unknown = client.post("/api/auth/login", json={"email": "nobody@example.com", "password": "wrong-password"})
    assert bad.status_code == 401 and unknown.status_code == 401
    assert bad.json()["detail"] == unknown.json()["detail"]


def test_me_requires_valid_token(client, auth_headers):
    assert client.get("/api/users/me").status_code == 401
    assert client.get("/api/users/me", headers={"Authorization": "Bearer garbage"}).status_code == 401
    r = client.get("/api/users/me", headers=auth_headers)
    assert r.status_code == 200 and r.json()["email"] == "ali@example.com"


def test_update_profile_and_change_password(client, auth_headers):
    r = client.patch("/api/users/me", json={"full_name": "Ali Renamed"}, headers=auth_headers)
    assert r.status_code == 200 and r.json()["full_name"] == "Ali Renamed"

    wrong = client.post("/api/users/me/password", headers=auth_headers,
                        json={"current_password": "nope-nope-1", "new_password": "brand-new-pass-1"})
    assert wrong.status_code == 400

    ok = client.post("/api/users/me/password", headers=auth_headers,
                     json={"current_password": "correct-horse-1", "new_password": "brand-new-pass-1"})
    assert ok.status_code == 204
    assert client.post("/api/auth/login", json={
        "email": "ali@example.com", "password": "brand-new-pass-1"}).status_code == 200
    assert client.post("/api/auth/login", json={
        "email": "ali@example.com", "password": "correct-horse-1"}).status_code == 401
