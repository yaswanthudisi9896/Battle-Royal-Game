from app.core.security import verify_password, get_password_hash, create_access_token, decode_access_token

def test_password_hashing():
    pwd = "secret_password_123"
    hashed = get_password_hash(pwd)
    assert verify_password(pwd, hashed) is True
    assert verify_password("wrong_password", hashed) is False

def test_jwt_token_flow():
    user_id = "user-12345"
    token = create_access_token(user_id)
    decoded = decode_access_token(token)
    assert decoded == user_id

def test_auth_api_routes(client):
    # Register user
    reg_data = {
        "username": "testwarrior",
        "email": "testwarrior@arenarush.io",
        "password": "Password123!",
        "avatar": "cyber_warrior"
    }
    response = client.post("/api/v1/auth/register", json=reg_data)
    assert response.status_code == 201
    res_json = response.json()
    assert res_json["username"] == "testwarrior"
    assert res_json["level"] == 1
    assert res_json["xp"] == 0

    # Login
    login_data = {
        "username": "testwarrior",
        "password": "Password123!"
    }
    login_res = client.post("/api/v1/auth/login", json=login_data)
    assert login_res.status_code == 200
    token_json = login_res.json()
    assert "access_token" in token_json
    token = token_json["access_token"]

    # Get Me profile
    headers = {"Authorization": f"Bearer {token}"}
    me_res = client.get("/api/v1/auth/me", headers=headers)
    assert me_res.status_code == 200
    assert me_res.json()["username"] == "testwarrior"
