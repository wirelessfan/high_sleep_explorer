"""管理员批量赠送：盲盒券 + 抽奖额度（全站 / 指定多选 / 幂等）。"""
import pytest
from starlette.testclient import TestClient

from app import content_loader, db
from app.main import app
from app.routers import relax


@pytest.fixture()
def client(tmp_path, monkeypatch):
    dbfile = tmp_path / "test.db"
    monkeypatch.setattr(db, "DB_PATH", dbfile)
    content_loader.clear_cache()
    from app.services import ratelimit
    ratelimit.reset()
    with TestClient(app) as c:
        yield c


def _make_account(username, password, nickname, role=None):
    from app import auth as _auth
    with db.tx() as conn:
        uid = _auth.new_id()
        conn.execute(
            "INSERT INTO users(id, token_hash, sync_code, nickname, username, "
            "password_hash, role, created_at, last_seen) VALUES (?,?,?,?,?,?,?,?,?)",
            (uid, _auth.hash_token(_auth.new_token()),
             _auth.normalize_sync_code(_auth.new_sync_code()),
             nickname, username, _auth.hash_password(password), role,
             "2026-01-01T00:00:00", "2026-01-01T00:00:00"),
        )
    return uid


def _login(client, username, password="12345678"):
    r = client.post("/api/v1/session/login", json={"username": username, "password": password})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['token']}"}


@pytest.fixture()
def admin(client):
    _make_account("dad", "12345678", "爸爸", role="admin")
    return _login(client, "dad")


def test_non_admin_cannot_gift(client):
    _make_account("sunny", "12345678", "小阳")
    h = _login(client, "sunny")
    r = client.post("/api/v1/admin/gift", headers=h,
                    json={"scope": "all", "regular": 5})
    assert r.status_code == 403


def test_scope_all_skips_guest_and_historical(client, admin):
    sunny = _make_account("sunny", "12345678", "小阳")
    student = _make_account("classmate01", "12345678", "同学甲")
    from app import auth as _auth
    guest_uid = "u_guest_test"
    with db.tx() as conn:
        conn.execute(
            "INSERT INTO users(id, token_hash, sync_code, nickname, username, password_hash, "
            "created_at, last_seen) VALUES (?,?,?,?,?,?,?,?)",
            (guest_uid, _auth.hash_token(_auth.new_token()),
             _auth.normalize_sync_code(_auth.new_sync_code()),
             "访客", "", _auth.hash_password("guestpass123"), "2026-01-01", "2026-01-01"),
        )

    r = client.post("/api/v1/admin/gift", headers=admin, json={
        "scope": "all", "blindbox_tickets": 10, "regular": 20, "prize": 2, "days": 7,
    })
    assert r.status_code == 200, r.text
    data = r.json()
    # dad 本身是正式管理员账号，也会被全站赠送；访客与历史账号必须被排除
    assert data["delivered"] == 3
    delivered_ids = {d["user_id"] for d in data["details"]}
    assert sunny in delivered_ids and student in delivered_ids
    assert guest_uid not in delivered_ids
    assert data["totals"] == {"blindbox_tickets": 30, "regular": 60, "prize": 6, "users": 3}

    with db.ro() as conn:
        # 新账号首次开盲盒页会自动到账 3 张当日券，这里校验「赠送增量」为 10
        tickets = conn.execute("SELECT blindbox_tickets FROM users WHERE id=?", (sunny,)).fetchone()[0]
        assert tickets == 13
        grants = conn.execute(
            "SELECT kind, amount, end_day FROM relax_grant WHERE user_id=? ORDER BY kind", (sunny,)
        ).fetchall()
    assert [(g["kind"], g["amount"]) for g in grants] == [("prize", 2), ("regular", 20)]
    from datetime import date, timedelta
    assert grants[0]["end_day"] == (date.fromisoformat(relax._today()) + timedelta(days=6)).isoformat()


def test_scope_selected_partial_skip(client, admin):
    sunny = _make_account("sunny", "12345678", "小阳")
    r = client.post("/api/v1/admin/gift", headers=admin, json={
        "scope": "selected",
        "user_ids": [sunny, "u_missing"],
        "blindbox_tickets": 5, "regular": 0, "prize": 0,
    })
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["delivered"] == 1
    assert data["details"][0]["user_id"] == sunny
    assert data["skipped"] == [{"user_id": "u_missing", "reason": "账号不存在"}]


def test_validation_errors(client, admin):
    _make_account("sunny", "12345678", "小阳")
    assert client.post("/api/v1/admin/gift", headers=admin,
                       json={"scope": "selected", "user_ids": [], "regular": 5}).status_code == 400
    assert client.post("/api/v1/admin/gift", headers=admin,
                       json={"scope": "all"}).status_code == 400
    assert client.post("/api/v1/admin/gift", headers=admin,
                       json={"scope": "all", "regular": 5, "days": 0}).status_code == 422


def test_idempotent_key_prevents_double_credit(client, admin):
    sunny = _make_account("sunny", "12345678", "小阳")
    payload = {
        "scope": "selected", "user_ids": [sunny],
        "blindbox_tickets": 7, "regular": 10, "prize": 1,
        "idempotency_key": "gift-1",
    }
    r1 = client.post("/api/v1/admin/gift", headers=admin, json=payload)
    assert r1.status_code == 200 and r1.json()["delivered"] == 1
    r2 = client.post("/api/v1/admin/gift", headers=admin, json=payload)
    assert r2.status_code == 200
    assert r2.json()["delivered"] == 0
    assert r2.json()["skipped"][0]["reason"] == "已发放过（幂等重放）"

    with db.ro() as conn:
        rows = conn.execute("SELECT COUNT(*) FROM relax_grant WHERE user_id=?", (sunny,)).fetchone()[0]
        event_n = conn.execute(
            "SELECT COUNT(*) FROM events WHERE user_id=? AND kind='admin_gift'", (sunny,)
        ).fetchone()[0]
    assert rows == 2 and event_n == 1


def test_gift_reflected_in_quota(client, admin):
    sunny = _make_account("sunny", "12345678", "小阳")
    h = _login(client, "sunny")
    client.post("/api/v1/admin/gift", headers=admin, json={
        "scope": "selected", "user_ids": [sunny], "regular": 9, "prize": 3, "days": 5,
    })
    q = client.get("/api/v1/relax/quota", headers=h).json()
    assert q["granted"] == 9
    assert q["prize"]["granted"] == 3
    from datetime import date, timedelta
    expected_end = (date.fromisoformat(relax._today()) + timedelta(days=4)).isoformat()
    assert q["grant_end"] == expected_end
