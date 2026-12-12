"""盲盒系统 + 许愿墙：抽盒、保底、兑换、每日限额、管理员审核守卫。"""
import pytest
from starlette.testclient import TestClient

from app import content_loader, db
from app.main import app


@pytest.fixture()
def client(tmp_path, monkeypatch):
    dbfile = tmp_path / "test.db"
    monkeypatch.setattr(db, "DB_PATH", dbfile)
    content_loader.clear_cache()
    from app.services import ratelimit
    ratelimit.reset()
    with TestClient(app) as c:
        yield c


@pytest.fixture()
def auth(client):
    r = client.post("/api/v1/session")
    assert r.status_code == 200
    return {"Authorization": f"Bearer {r.json()['token']}"}


@pytest.fixture()
def clean(client):
    """全新匿名用户 + 固定基线（3 张券、0 积分、空事件）。

    其他测试文件可能调用 db.init_db() 或写入同名用户，导致共享状态串扰；
    这里在用例开始前显式重置，保证盲盒/许愿相关断言可重复。
    """
    from app import auth as _auth
    r = client.post("/api/v1/session")
    token = r.json()["token"]
    with db.tx() as conn:
        uid = conn.execute("SELECT id FROM users WHERE token_hash=?",
                           (_auth.hash_token(token),)).fetchone()["id"]
        conn.execute("DELETE FROM events WHERE user_id=? AND kind<>'bbox_daily'", (uid,))
        conn.execute("DELETE FROM blindbox_owned WHERE user_id=?", (uid,))
        conn.execute("DELETE FROM wishes WHERE user_id=?", (uid,))
        conn.execute("UPDATE users SET blindbox_tickets=3, points=0, bb_pity_sr=0, "
                     "bb_pity_ssr=0 WHERE id=?", (uid,))
    return {"Authorization": f"Bearer {token}"}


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


def _login(client, username, password="123456"):
    r = client.post("/api/v1/session/login", json={"username": username, "password": password})
    assert r.status_code == 200
    return {"Authorization": f"Bearer {r.json()['token']}"}


class _NoRateLimit:
    """绕过盲盒 1 秒限流（测试里连续开盒）。"""

    def __init__(self, monkeypatch):
        self.mp = monkeypatch

    def __enter__(self):
        from app.services import blindbox
        original = blindbox.draw

        def patched(conn, user, count, key):
            res = original(conn, user, count, key)
            # 把最近一条 blindbox 事件推到 2 秒前，让下一次通过限流检查。
            # 必须用与 events.now() 相同的 ISO(秒级) 格式，否则 fromisoformat 解析失败。
            from datetime import datetime, timedelta
            backdated = (datetime.now() - timedelta(seconds=2)).isoformat(timespec="seconds")
            conn.execute(
                "UPDATE events SET created_at=? "
                "WHERE id=(SELECT MAX(id) FROM events WHERE kind='blindbox')",
                (backdated,),
            )
            return res

        self.mp.setattr(blindbox, "draw", patched)
        return self

    def __exit__(self, *exc):
        return False


# ---------- 内容与初始状态 ----------

def test_blindbox_content_and_initial_state(client, clean):
    r = client.get("/api/v1/blindbox", headers=clean)
    assert r.status_code == 200
    d = r.json()

    chars = content_loader.blindbox_characters()["characters"]
    assert d["total"] == len(chars) == 22
    assert d["tickets"] == 3, "匿名新用户默认 3 张体验券"
    assert d["unlocked"] == 0
    assert d["costs"]["single"] == 1 and d["costs"]["ten"] == 9
    assert set(d["rates"]) == {"N", "R", "SR", "SSR", "UR"}
    assert sum(d["rates"].values()) == pytest.approx(100)

    by_rarity = {}
    for c in chars:
        by_rarity[c["rarity"]] = by_rarity.get(c["rarity"], 0) + 1
    assert by_rarity == {"N": 2, "R": 4, "SR": 6, "SSR": 6, "UR": 4}


def test_blindbox_gallery_has_image_paths(client, auth):
    d = client.get("/api/v1/blindbox", headers=auth).json()
    for c in d["gallery"]:
        assert c["image"].startswith("/assets/blindbox/")
        assert ".png" in c["image"], "角色图应为 PNG（可带 ?v= 版本戳）"
        assert c["unlocked"] is False
        assert c["value_cny"] >= 0


# ---------- 抽盒 ----------

def test_draw_requires_tickets(client, clean, monkeypatch):
    # 花光 3 张券后第 4 次必须报「券不足」（全程绕过 1 秒限流，确保测的是余额而非限流）
    with _NoRateLimit(monkeypatch):
        for i in range(3):
            r = client.post("/api/v1/blindbox/draw",
                            json={"count": 1, "idempotency_key": f"k{i}"}, headers=clean)
            assert r.status_code == 200, r.text
        r = client.post("/api/v1/blindbox/draw", json={"count": 1, "idempotency_key": "k4"},
                        headers=clean)
    assert r.status_code == 400
    assert "盲盒券不足" in r.json()["detail"]


def test_draw_consumes_one_ticket(client, auth):
    r = client.post("/api/v1/blindbox/draw", json={"count": 1, "idempotency_key": "d1"},
                    headers=auth)
    assert r.status_code == 200
    d = r.json()
    assert d["cost"] == 1
    assert d["tickets_left"] == 2
    assert len(d["results"]) == 1
    item = d["results"][0]
    assert item["character_id"] and item["name"]
    assert item["rarity"] in ("N", "R", "SR", "SSR", "UR")
    assert item["series"] in ("classic", "limited")
    assert item["image"].startswith("/assets/blindbox/")


def test_draw_ten_costs_nine(client, auth):
    # 先补满券（新用户 3 张不够十连）；按 token_hash 精确定位，避免并行测试串库
    from app import auth as _auth
    with db.tx() as conn:
        uid = conn.execute("SELECT id FROM users WHERE token_hash=?",
                           (_auth.hash_token(auth["Authorization"][7:]),)).fetchone()["id"]
        conn.execute("UPDATE users SET blindbox_tickets = 20 WHERE id=?", (uid,))

    r = client.post("/api/v1/blindbox/draw", json={"count": 10, "idempotency_key": "ten"},
                    headers=auth)
    assert r.status_code == 200
    d = r.json()
    assert d["cost"] == 9
    # 重复角色会返还券，故校验「扣券净值上限」而非固定余额
    assert 11 <= d["tickets_left"] <= 20
    assert len(d["results"]) == 10


def test_draw_idempotent(client, auth):
    first = client.post("/api/v1/blindbox/draw",
                        json={"count": 1, "idempotency_key": "same-key"}, headers=auth).json()
    second = client.post("/api/v1/blindbox/draw",
                         json={"count": 1, "idempotency_key": "same-key"}, headers=auth).json()
    assert second["replayed"] is True
    assert second["tickets_left"] == first["tickets_left"], "重放不再扣券"


def test_draw_rate_limited(client, clean, monkeypatch):
    from datetime import datetime
    from app.services import blindbox, events
    instant=datetime.now().replace(microsecond=0)
    class Frozen(datetime):
        @classmethod
        def now(cls,tz=None):
            return instant if tz is None else instant.replace(tzinfo=tz)
    monkeypatch.setattr(blindbox,'datetime',Frozen)
    monkeypatch.setattr(events,'now',lambda:instant.isoformat(timespec='seconds'))
    # clean fixture 已清空该用户的事件与券，从零开始才测得准 1 秒限流
    first = client.post("/api/v1/blindbox/draw",
                        json={"count": 1, "idempotency_key": "r1"}, headers=clean)
    assert first.status_code == 200, first.text
    r = client.post("/api/v1/blindbox/draw", json={"count": 1, "idempotency_key": "r2"},
                    headers=clean)
    assert r.status_code == 400
    assert "太快" in r.json()["detail"]

def test_draw_invalid_count(client, auth):
    r = client.post("/api/v1/blindbox/draw", json={"count": 11, "idempotency_key": "x"},
                    headers=auth)
    assert r.status_code == 422, "Pydantic 层拦截 1..10"


# ---------- 保底与重复补偿 ----------

def test_pity_ssr_forces_ssr(auth, client):
    """把保底计数推到 pity_ssr-1，下一次必出 SSR 或 UR 并同时重置两项保底。"""
    from app.services import blindbox
    cfg = content_loader.rewards()["blindbox"]
    with db.tx() as conn:
        user = conn.execute("SELECT * FROM users LIMIT 1").fetchone()
        conn.execute("UPDATE users SET bb_pity_ssr=?, bb_pity_sr=5, blindbox_tickets=10 WHERE id=?",
                     (cfg["pity_ssr"] - 1, user["id"]))
        fresh = conn.execute("SELECT * FROM users WHERE id=?", (user["id"],)).fetchone()
        res = blindbox.draw(conn, fresh, 1, "pity-test")
        after = conn.execute("SELECT bb_pity_sr, bb_pity_ssr FROM users WHERE id=?", (user["id"],)).fetchone()
    assert res["replayed"] is False
    assert res["results"][0]["rarity"] in ("SSR", "UR")
    assert res["pity_ssr"] == 0, "SSR/UR 后 pity_ssr 清零"
    assert res["pity_sr"] == 0, "SSR/UR 后 pity_sr 清零"
    assert (after["bb_pity_sr"], after["bb_pity_ssr"]) == (0, 0)


def test_duplicate_returns_tickets(client, auth, monkeypatch):
    """把 8 个角色全部解锁后再开，重复项按稀有度返券。"""
    from app import auth as _auth
    with db.tx() as conn:
        uid = conn.execute("SELECT id FROM users LIMIT 1").fetchone()["id"]
        for ch in content_loader.blindbox_characters()["characters"]:
            conn.execute(
                "INSERT INTO blindbox_owned(user_id, character_id, count, first_at) VALUES (?,?,1,?)",
                (uid, ch["id"], "2026-01-01T00:00:00"),
            )
        conn.execute("UPDATE users SET blindbox_tickets=50 WHERE id=?", (uid,))

    with _NoRateLimit(monkeypatch):
        total_back = 0
        for i in range(6):
            r = client.post("/api/v1/blindbox/draw",
                            json={"count": 10, "idempotency_key": f"dup{i}"}, headers=auth)
            assert r.status_code == 200
            total_back += r.json()["tickets_back"]
    assert total_back > 0, "全收集后应持续返还盲盒券"


# ---------- 积分换券 ----------

def test_exchange_points_to_tickets(client, clean):
    with db.tx() as conn:
        conn.execute("UPDATE users SET points = 250")

    r = client.post("/api/v1/blindbox/exchange", json={"count": 1}, headers=clean)
    assert r.status_code == 200
    d = r.json()
    assert d["points_spent"] == 100
    assert d["points_left"] == 150
    assert d["tickets_total"] == 4, "原有 3 张 + 兑换 1 张"


def test_exchange_daily_limit(client, clean):
    with db.tx() as conn:
        conn.execute("UPDATE users SET points = 1000")
    first = client.post("/api/v1/blindbox/exchange", json={"count": 5}, headers=clean)
    assert first.status_code == 200 and first.json()['left_today'] == 4
    second = client.post("/api/v1/blindbox/exchange", json={"count": 4}, headers=clean)
    assert second.status_code == 200 and second.json()['left_today'] == 0
    r = client.post("/api/v1/blindbox/exchange", json={"count": 1}, headers=clean)
    assert r.status_code == 400
    assert "每天最多兑换 9 张" in r.json()["detail"]


def test_exchange_insufficient_points(client, clean):
    r = client.post("/api/v1/blindbox/exchange", json={"count": 1}, headers=clean)
    assert r.status_code == 400
    assert "积分不足" in r.json()["detail"]


# ---------- 实物兑换 ----------

def test_redeem_requires_copy(client):
    r = client.post("/api/v1/session")
    h = {"Authorization": f"Bearer {r.json()['token']}"}
    r2 = client.post("/api/v1/blindbox/redeem", json={"character_id": "labubu-mint"}, headers=h)
    assert r2.status_code == 400
    assert "副本" in r2.json()["detail"]


def test_redeem_creates_code_and_consumes_copy(client):
    r = client.post("/api/v1/session")
    h = {"Authorization": f"Bearer {r.json()['token']}"}
    with db.tx() as conn:
        uid = conn.execute("SELECT id FROM users LIMIT 1").fetchone()["id"]
        conn.execute(
            "INSERT INTO blindbox_owned(user_id, character_id, count, first_at) VALUES (?,?,2,?)",
            (uid, "labubu-rose", "2026-01-01T00:00:00"),
        )

    r2 = client.post("/api/v1/blindbox/redeem", json={"character_id": "labubu-rose"}, headers=h)
    assert r2.status_code == 200
    d = r2.json()
    assert d["value_cny"] == 100, "SSR 面值 100"
    assert d["code"].count("-") == 2, "兑现码形如 XXXX-XXXX-XXXX"
    assert d["copies_left"] == 1

    # 图鉴仍解锁
    gal = client.get("/api/v1/blindbox", headers=h).json()["gallery"]
    target = next(g for g in gal if g["id"] == "labubu-rose")
    assert target["unlocked"] is True and target["count"] == 1


def test_redeem_once_per_month(client):
    r = client.post("/api/v1/session")
    h = {"Authorization": f"Bearer {r.json()['token']}"}
    with db.tx() as conn:
        uid = conn.execute("SELECT id FROM users LIMIT 1").fetchone()["id"]
        conn.execute(
            "INSERT INTO blindbox_owned(user_id, character_id, count, first_at) VALUES (?,?,3,?)",
            (uid, "labubu-mint", "2026-01-01T00:00:00"),
        )
    assert client.post("/api/v1/blindbox/redeem",
                       json={"character_id": "labubu-mint"}, headers=h).status_code == 200
    r2 = client.post("/api/v1/blindbox/redeem", json={"character_id": "labubu-mint"}, headers=h)
    assert r2.status_code == 400
    assert "本月" in r2.json()["detail"]


def test_blindbox_codes_visible_to_parent_verify(client):
    """实物兑换产出的码在家长核销接口里可兑现。"""
    _make_account("dad", "123456", "爸爸", role="admin")
    dad = _login(client, "dad")

    r = client.post("/api/v1/session")
    kid_token = r.json()["token"]
    kid = {"Authorization": f"Bearer {kid_token}"}
    # 按 token_hash 精确定位这个匿名用户，避免误取到 dad 那一行
    from app import auth as _auth
    with db.tx() as conn:
        uid = conn.execute("SELECT id FROM users WHERE token_hash=?",
                           (_auth.hash_token(kid_token),)).fetchone()["id"]
        conn.execute("UPDATE users SET username='registered_kid',password_hash=? WHERE id=?",(_auth.hash_password('test-password'),uid))
        conn.execute(
            "INSERT INTO blindbox_owned(user_id, character_id, count, first_at) VALUES (?,?,1,?)",
            (uid, "labubu-sky", "2026-01-01T00:00:00"),
        )
    code = client.post("/api/v1/blindbox/redeem",
                       json={"character_id": "labubu-sky"}, headers=kid).json()["code"]

    v = client.post("/api/v1/achievements/verify", json={"code": code}, headers=dad)
    assert v.status_code == 200
    assert v.json()["value_cny"] == 10, "R 级面值 10"
    assert v.json()["redeemed_by"] == "dad"


# ---------- 许愿墙 ----------

def test_wish_submit_rewards_ticket(client, clean):
    before = client.get("/api/v1/blindbox", headers=clean).json()["tickets"]
    r = client.post("/api/v1/wishes", json={"content": "希望增加化学方程式的配平练习"}, headers=clean)
    assert r.status_code == 200
    d = r.json()
    assert d["bonus"] == 1
    assert d["left_today"] == 2
    after = client.get("/api/v1/blindbox", headers=clean).json()["tickets"]
    assert after == before + 1


def test_wish_daily_limit_three(client, auth):
    for i in range(3):
        r = client.post("/api/v1/wishes", json={"content": f"第 {i} 条改进意见内容"}, headers=auth)
        assert r.status_code == 200, r.text
    r4 = client.post("/api/v1/wishes", json={"content": "第四条意见应该被拒绝"}, headers=auth)
    assert r4.status_code == 400
    assert "已经提了" in r4.json()["detail"]


def test_wish_too_short(client, auth):
    r = client.post("/api/v1/wishes", json={"content": "短"}, headers=auth)
    assert r.status_code == 400
    assert "太短" in r.json()["detail"]


def test_wish_dedup(client, auth):
    text = "希望错题本支持导出成 PDF 方便打印"
    assert client.post("/api/v1/wishes", json={"content": text}, headers=auth).status_code == 200
    r = client.post("/api/v1/wishes", json={"content": text}, headers=auth)
    assert r.status_code == 400
    assert "提过了" in r.json()["detail"]


def test_wall_lists_and_marks_mine(client, auth):
    client.post("/api/v1/wishes", json={"content": "希望首页显示本周学习时长统计"}, headers=auth)
    d = client.get("/api/v1/wishes", headers=auth).json()
    assert d["per_day"] == 3
    assert d["ticket_reward"] == 1
    assert len(d["items"]) == 1
    assert d["items"][0]["mine"] is True
    assert d["items"][0]["status"] == "open"
    assert d["left_today"] == 2


def test_admin_wish_moderation(client):
    _make_account("dad", "123456", "爸爸", role="admin")
    dad = _login(client, "dad")
    r = client.post("/api/v1/session")
    kid = {"Authorization": f"Bearer {r.json()['token']}"}
    wid = client.post("/api/v1/wishes", json={"content": "希望增加错题重做的计时器"},
                      headers=kid).json()["id"]

    lst = client.get("/api/v1/admin/wishes", headers=dad)
    assert lst.status_code == 200
    assert any(item["id"] == wid for item in lst.json()["items"])

    r2 = client.patch(f"/api/v1/admin/wishes/{wid}",
                      json={"status": "planned", "reply": "已排期，下个版本做"}, headers=dad)
    assert r2.status_code == 200
    assert r2.json()["status"] == "planned"
    assert r2.json()["reply"] == "已排期，下个版本做"

    wall = client.get("/api/v1/wishes", headers=kid).json()
    assert wall["items"][0]["reply"] == "已排期，下个版本做"


def test_admin_wish_requires_admin(client, auth):
    assert client.get("/api/v1/admin/wishes", headers=auth).status_code == 403
    r = client.patch("/api/v1/admin/wishes/w_x", json={"status": "done"}, headers=auth)
    assert r.status_code == 403


def test_admin_wish_invalid_status(client):
    _make_account("dad", "123456", "爸爸", role="admin")
    dad = _login(client, "dad")
    r = client.post("/api/v1/session")
    kid = {"Authorization": f"Bearer {r.json()['token']}"}
    wid = client.post("/api/v1/wishes", json={"content": "希望支持夜间模式"},
                      headers=kid).json()["id"]
    r2 = client.patch(f"/api/v1/admin/wishes/{wid}", json={"status": "nope"}, headers=dad)
    assert r2.status_code == 400


# ---------- 迁移 ----------

def test_v7_to_v8_migration(tmp_path, monkeypatch):
    """老库（v7）升级后应有盲盒字段与两张新表，且默认发体验券。"""
    import sqlite3
    dbfile = tmp_path / "old.db"
    conn = sqlite3.connect(dbfile)
    conn.executescript("""
    CREATE TABLE schema_version (id INTEGER PRIMARY KEY CHECK (id=1), version INTEGER NOT NULL);
    INSERT INTO schema_version(id, version) VALUES (1, 7);
    CREATE TABLE users (
        id TEXT PRIMARY KEY, token_hash TEXT NOT NULL UNIQUE, sync_code TEXT NOT NULL UNIQUE,
        nickname TEXT NOT NULL DEFAULT 'sunny', username TEXT, password_hash TEXT,
        points INTEGER NOT NULL DEFAULT 0, streak INTEGER NOT NULL DEFAULT 0, last_checkin TEXT,
        tickets INTEGER NOT NULL DEFAULT 0, shards INTEGER NOT NULL DEFAULT 0,
        pity_sr INTEGER NOT NULL DEFAULT 0, pity_ssr INTEGER NOT NULL DEFAULT 0,
        makeup_used INTEGER NOT NULL DEFAULT 0, makeup_month TEXT, role TEXT,
        created_at TEXT NOT NULL, last_seen TEXT NOT NULL);
    INSERT INTO users(id, token_hash, sync_code, created_at, last_seen)
        VALUES ('u_old','th','sc','2026-01-01','2026-01-01');
    """)
    conn.commit()
    conn.close()

    monkeypatch.setattr(db, "DB_PATH", dbfile)
    db.init_db()

    with db.ro() as c:
        cols = {r["name"] for r in c.execute("PRAGMA table_info(users)").fetchall()}
        assert {"blindbox_tickets", "bb_pity_sr", "bb_pity_ssr"} <= cols
        row = c.execute("SELECT blindbox_tickets, bb_pity_sr FROM users WHERE id='u_old'").fetchone()
        assert row["blindbox_tickets"] == 3, "老用户补 3 张体验券"
        assert row["bb_pity_sr"] == 0
        tables = {r["name"] for r in c.execute(
            "SELECT name FROM sqlite_master WHERE type='table'").fetchall()}
        assert {"blindbox_owned", "wishes"} <= tables
        assert c.execute("SELECT version FROM schema_version WHERE id=1").fetchone()["version"] == db.SCHEMA_VERSION

    # 幂等：再跑一次不报错
    db.init_db()


def test_svg_assets_exist(client):
    """盲盒资产必须真实存在且可访问（前端直接引用，缺一个就是破图）。"""
    chars = content_loader.blindbox_characters()["characters"]
    assert len(chars) == 22
    for ch in chars:
        assert ".png" in ch["image"]
    r = client.get(f"/assets/blindbox/{chars[0]['image']}")
    assert r.status_code == 200
    assert "png" in r.headers.get("content-type", "")
    assert client.get("/assets/blindbox/box.svg").status_code == 200


def test_classic_eight_and_limited_fourteen_characters(client, clean):
    """老 8 款经典角色全部保留，14 款明星/联名/限量角色属性与图片齐全。"""
    data = content_loader.blindbox_characters()
    assert data["version"] == 4
    chars = data["characters"]
    by_id = {c["id"]: c for c in chars}

    classic_ids = [
        "labubu-classic", "labubu-mint", "labubu-peach", "labubu-sky",
        "labubu-lemon", "labubu-lilac", "labubu-rose", "labubu-aurora",
    ]
    limited_ids = [
        "labubu-macaron-soymilk", "labubu-coca-cola", "labubu-pronounce", "labubu-mokoko",
        "labubu-chestnut-cocoa", "labubu-vans", "labubu-zimomo-angel", "labubu-mint-auction",
        "labubu-louvre", "labubu-thai", "labubu-halloween", "labubu-sacai",
        "labubu-mega-1000", "labubu-flip-with-me",
    ]
    assert set(by_id) == set(classic_ids + limited_ids)
    for cid in classic_ids:
        assert by_id[cid]["series"] == "classic"
        assert by_id[cid]["edition"]
    for cid in limited_ids:
        ch = by_id[cid]
        assert ch["series"] == "limited"
        assert ch["edition"]
        r = client.get(f"/assets/blindbox/{ch['image']}")
        assert r.status_code == 200 and len(r.content) > 10000

    gal = client.get("/api/v1/blindbox", headers=clean).json()["gallery"]
    assert len(gal) == 22
    assert all(g["series"] in ("classic", "limited") and g["edition"] for g in gal)


def test_ur_duplicate_tickets_and_redeem_value(client, clean, monkeypatch):
    """UR 重复抽中返还 3 张盲盒券，UR 实物兑换面值为 180 元。"""
    from app import auth as _auth
    from app.services import blindbox

    with db.tx() as conn:
        uid = conn.execute(
            "SELECT id FROM users WHERE token_hash=?",
            (_auth.hash_token(clean["Authorization"][7:]),),
        ).fetchone()["id"]
        ur_ids = [c["id"] for c in content_loader.blindbox_characters()["characters"]
                  if c["rarity"] == "UR"]
        for ch_id in ur_ids:
            conn.execute(
                "INSERT INTO blindbox_owned(user_id, character_id, count, first_at) VALUES (?,?,1,?)",
                (uid, ch_id, "2026-01-01T00:00:00"),
            )
        conn.execute("UPDATE users SET blindbox_tickets=5, bb_pity_sr=4, bb_pity_ssr=10 WHERE id=?", (uid,))

    monkeypatch.setattr(blindbox, "_roll_rarity", lambda *args: "UR")
    draw_res = client.post(
        "/api/v1/blindbox/draw",
        json={"count": 1, "idempotency_key": "ur-dup"},
        headers=clean,
    )
    assert draw_res.status_code == 200, draw_res.text
    d = draw_res.json()
    assert d["results"][0]["rarity"] == "UR"
    assert d["results"][0]["tickets_back"] == 3
    assert d["tickets_back"] == 3
    assert d["tickets_left"] == 7  # 5 - 1 + 3
    assert d["pity"]["pity_sr"] == 0 and d["pity"]["pity_ssr"] == 0

    redeem_res = client.post(
        "/api/v1/blindbox/redeem",
        json={"character_id": "labubu-mint-auction"},
        headers=clean,
    )
    assert redeem_res.status_code == 200, redeem_res.text
    rd = redeem_res.json()
    assert rd["rarity"] == "UR"
    assert rd["value_cny"] == 180


def test_blindbox_assets_from_mit_source(client):
    """角色图必须来自 MIT 许可素材，且文件真实存在。"""
    data = content_loader.blindbox_characters()
    src = data.get("source") or {}
    assert src.get("license") == "MIT", "角色素材必须是 MIT 许可"
    assert "leafer-labubu" in src.get("repo", "")
    for ch in data["characters"]:
        r = client.get(f"/assets/blindbox/{ch['image']}")
        assert r.status_code == 200, ch["image"]
        assert len(r.content) > 10000, f"{ch['image']} 过小，可能缺图"


# ---------- 管理员在许愿墙上直接回复 ----------

def test_wall_exposes_is_admin_flag(client):
    _make_account("dad", "123456", "爸爸", role="admin")
    dad = _login(client, "dad")
    kid = {"Authorization": f"Bearer {client.post('/api/v1/session').json()['token']}"}

    assert client.get("/api/v1/wishes", headers=dad).json()["is_admin"] is True
    assert client.get("/api/v1/wishes", headers=kid).json()["is_admin"] is False


def test_admin_can_reply_from_wall(client):
    """管理员拿到墙数据后直接 PATCH，回复应立刻出现在同一份墙数据里。"""
    _make_account("dad", "123456", "爸爸", role="admin")
    dad = _login(client, "dad")
    kid = {"Authorization": f"Bearer {client.post('/api/v1/session').json()['token']}"}

    wid = client.post("/api/v1/wishes", headers=kid,
                      json={"content": "希望盲盒能开出更多种类的角色"}).json()["id"]

    wall = client.get("/api/v1/wishes", headers=dad).json()
    target = next(i for i in wall["items"] if i["id"] == wid)
    assert target["reply"] is None and target["status"] == "open"

    r = client.patch(f"/api/v1/admin/wishes/{wid}", headers=dad,
                     json={"status": "planned", "reply": "已经在画新角色了，下版上"})
    assert r.status_code == 200

    after = client.get("/api/v1/wishes", headers=dad).json()
    item = next(i for i in after["items"] if i["id"] == wid)
    assert item["reply"] == "已经在画新角色了，下版上"
    assert item["status"] == "planned"

    # 普通用户也能看到回复
    kid_view = client.get("/api/v1/wishes", headers=kid).json()
    assert next(i for i in kid_view["items"] if i["id"] == wid)["reply"] == "已经在画新角色了，下版上"


def test_admin_can_reply_without_changing_status(client):
    """只回复不改状态也应生效（回复与状态解耦）。"""
    _make_account("dad", "123456", "爸爸", role="admin")
    dad = _login(client, "dad")
    kid = {"Authorization": f"Bearer {client.post('/api/v1/session').json()['token']}"}
    wid = client.post("/api/v1/wishes", headers=kid,
                      json={"content": "希望能导出错题 PDF"}).json()["id"]

    r = client.patch(f"/api/v1/admin/wishes/{wid}", headers=dad,
                     json={"status": "open", "reply": "收到，先记下来"})
    assert r.status_code == 200
    assert r.json()["status"] == "open"
    assert r.json()["reply"] == "收到，先记下来"


def test_non_admin_cannot_patch_wish(client):
    kid = {"Authorization": f"Bearer {client.post('/api/v1/session').json()['token']}"}
    wid = client.post("/api/v1/wishes", headers=kid,
                      json={"content": "普通用户不能自己回复自己"}).json()["id"]
    r = client.patch(f"/api/v1/admin/wishes/{wid}", headers=kid,
                     json={"status": "done", "reply": "我自己批准自己"})
    assert r.status_code == 403


def test_admin_wish_status_only_preserves_reply_and_delete(client):
    """只改状态不传 reply 时不得抹掉已有回复；管理员可删除测试心愿并释放当日配额。"""
    _make_account("dad", "123456", "爸爸", role="admin")
    dad = _login(client, "dad")
    kid = {"Authorization": f"Bearer {client.post('/api/v1/session').json()['token']}"}

    wid = client.post("/api/v1/wishes", headers=kid,
                      json={"content": "希望化学题尽量用分数表示除不尽小数"}).json()["id"]

    r1 = client.patch(f"/api/v1/admin/wishes/{wid}", headers=dad,
                      json={"status": "planned", "reply": "收到，正在改题库"}).json()
    assert r1["reply"] == "收到，正在改题库"
    assert r1["reply_at"]

    # 只传 status='done'（不传 reply），原回复应完整保留
    r2 = client.patch(f"/api/v1/admin/wishes/{wid}", headers=dad,
                      json={"status": "done"}).json()
    assert r2["status"] == "done"
    assert r2["reply"] == "收到，正在改题库"
    assert r2["reply_at"] == r1["reply_at"]

    # 非管理员不能删除；管理员删除后心愿消失且当日配额恢复
    assert client.delete(f"/api/v1/admin/wishes/{wid}", headers=kid).status_code == 403
    assert client.delete(f"/api/v1/admin/wishes/{wid}", headers=dad).status_code == 200
    wall = client.get("/api/v1/wishes", headers=kid).json()
    assert all(w["id"] != wid for w in wall["items"])
    assert wall["mine_today"] == 0 and wall["left_today"] == 3


def test_character_id_migration_is_idempotent(tmp_path, monkeypatch):
    """旧 bubu-* 图鉴记录迁移到 labubu-*，且重复迁移安全。"""
    dbfile = tmp_path / "mig.db"
    monkeypatch.setattr(db, "DB_PATH", dbfile)
    db.init_db()

    with db.tx() as conn:
        conn.execute("INSERT INTO users(id, token_hash, sync_code, created_at, last_seen) "
                     "VALUES ('u_m','th','sc','2026-01-01','2026-01-01')")
        conn.execute("INSERT INTO blindbox_owned(user_id, character_id, count, first_at) "
                     "VALUES ('u_m','bubu-mint',2,'2026-01-01T00:00:00')")
        conn.execute("INSERT INTO blindbox_owned(user_id, character_id, count, first_at) "
                     "VALUES ('u_m','bubu-galaxy',1,'2026-01-02T00:00:00')")

    db.init_db()  # 触发迁移
    db.init_db()  # 再跑一次验证幂等

    with db.ro() as conn:
        rows = {r["character_id"]: r["count"] for r in conn.execute(
            "SELECT character_id, count FROM blindbox_owned WHERE user_id='u_m'").fetchall()}
    assert rows == {"labubu-mint": 2, "labubu-rose": 1}, rows


# ---------- 角色回炉计划 ----------

def _clean_uid(clean_headers):
    from app import auth as _auth
    with db.ro() as conn:
        return conn.execute(
            "SELECT id FROM users WHERE token_hash=?",
            (_auth.hash_token(clean_headers["Authorization"][7:]),),
        ).fetchone()["id"]


def test_blindbox_exposes_recycle_config(client, clean):
    d = client.get("/api/v1/blindbox", headers=clean).json()
    rc = d["recycle"]
    assert rc["cost"] == 5
    assert rc["max_boxes"] == 10
    assert set(rc["tiers"]) == {"N", "R", "SR", "SSR"}
    expected_pools = {
        "N": {"N", "SR", "SSR", "UR"},
        "R": {"R", "SR", "SSR", "UR"},
        "SR": {"SR", "SSR", "UR"},
        "SSR": {"SSR", "UR"},
    }
    for tier_key, expected_rarities in expected_pools.items():
        pool = rc["tiers"][tier_key]["pool"]
        assert sum(pool.values()) == pytest.approx(100)
        assert set(pool) == expected_rarities


def test_recycle_single_character_n_never_rolls_r(client, clean):
    uid = _clean_uid(clean)
    with db.tx() as conn:
        conn.execute(
            "INSERT INTO blindbox_owned(user_id, character_id, count, first_at) VALUES (?,?,36,?)",
            (uid, "labubu-mint", "2026-01-01T00:00:00"),
        )
        conn.execute(
            "UPDATE users SET blindbox_tickets=7, bb_pity_sr=4, bb_pity_ssr=12 WHERE id=?",
            (uid,),
        )

    r = client.post(
        "/api/v1/blindbox/recycle",
        json={
            "rarity": "N",
            "boxes": 7,
            "character_id": "labubu-mint",
            "idempotency_key": "rec-n-single",
        },
        headers=clean,
    )
    assert r.status_code == 200, r.text
    d = r.json()
    assert d["replayed"] is False
    assert d["box_name"] == "普通回炉盲盒"
    assert d["tickets_back"] == 0
    assert d["consumed"] == [{"character_id": "labubu-mint", "name": "薄荷布布", "count": 35}]
    assert len(d["results"]) == 7
    assert all(item["rarity"] in {"N", "SR", "SSR", "UR"} for item in d["results"])
    assert all(item["rarity"] != "R" for item in d["results"])
    assert d["tickets"] == 7
    assert d["pity"]["pity_sr"] == 4 and d["pity"]["pity_ssr"] == 12

    mint_drawn = sum(1 for item in d["results"] if item["character_id"] == "labubu-mint")
    mint_gal = next(g for g in d["gallery"] if g["id"] == "labubu-mint")
    assert mint_gal["unlocked"] is True
    assert mint_gal["count"] == 1 + mint_drawn


def test_recycle_mixed_sr_preserves_unlocked_when_zero(client, clean, monkeypatch):
    from app.services import blindbox
    uid = _clean_uid(clean)
    with db.tx() as conn:
        conn.execute(
            "INSERT INTO blindbox_owned(user_id, character_id, count, first_at) VALUES (?,?,3,?)",
            (uid, "labubu-mokoko", "2026-01-01T00:00:00"),
        )
        conn.execute(
            "INSERT INTO blindbox_owned(user_id, character_id, count, first_at) VALUES (?,?,2,?)",
            (uid, "labubu-pronounce", "2026-01-01T00:00:00"),
        )

    # 先测真实概率池抽取：只能出 SR / SSR / UR
    r = client.post(
        "/api/v1/blindbox/recycle",
        json={"rarity": "SR", "boxes": 1, "idempotency_key": "rec-sr-mix"},
        headers=clean,
    )
    assert r.status_code == 200, r.text
    d = r.json()
    assert d["box_name"] == "SR 级回炉盲盒"
    assert d["consumed"] == [
        {"character_id": "labubu-mokoko", "name": "甜心 MOKOKO", "count": 3},
        {"character_id": "labubu-pronounce", "name": "幸运之翼", "count": 2},
    ]
    assert len(d["results"]) == 1
    rolled_id = d["results"][0]["character_id"]
    assert d["results"][0]["rarity"] in {"SR", "SSR", "UR"}

    by_id = {g["id"]: g for g in d["gallery"]}
    assert by_id["labubu-mokoko"]["unlocked"] is True
    assert by_id["labubu-mokoko"]["count"] == (1 if rolled_id == "labubu-mokoko" else 0)
    assert by_id["labubu-pronounce"]["unlocked"] is True
    assert by_id["labubu-pronounce"]["count"] == (1 if rolled_id == "labubu-pronounce" else 0)

    # 再固定抽到 UR，明确验证两位原料角色 count == 0 且 unlocked 仍为 True
    with db.tx() as conn:
        conn.execute("DELETE FROM events WHERE user_id=? AND kind='bbox_recycle'", (uid,))
        conn.execute(
            "UPDATE blindbox_owned SET count=3 WHERE user_id=? AND character_id='labubu-mokoko'",
            (uid,),
        )
        conn.execute(
            "UPDATE blindbox_owned SET count=2 WHERE user_id=? AND character_id='labubu-pronounce'",
            (uid,),
        )
    monkeypatch.setattr(blindbox, "_roll_recycle_rarity", lambda _pool: "UR")
    r2 = client.post(
        "/api/v1/blindbox/recycle",
        json={"rarity": "SR", "boxes": 1, "idempotency_key": "rec-sr-mix-ur"},
        headers=clean,
    )
    assert r2.status_code == 200, r2.text
    by_id2 = {g["id"]: g for g in r2.json()["gallery"]}
    assert by_id2["labubu-mokoko"]["count"] == 0 and by_id2["labubu-mokoko"]["unlocked"] is True
    assert by_id2["labubu-pronounce"]["count"] == 0 and by_id2["labubu-pronounce"]["unlocked"] is True


def test_recycle_ssr_and_reject_ur(client, clean):
    uid = _clean_uid(clean)
    with db.tx() as conn:
        conn.execute(
            "INSERT INTO blindbox_owned(user_id, character_id, count, first_at) VALUES (?,?,5,?)",
            (uid, "labubu-rose", "2026-01-01T00:00:00"),
        )
        conn.execute(
            "INSERT INTO blindbox_owned(user_id, character_id, count, first_at) VALUES (?,?,5,?)",
            (uid, "labubu-zimomo-angel", "2026-01-01T00:00:00"),
        )

    r_ssr = client.post(
        "/api/v1/blindbox/recycle",
        json={
            "rarity": "SSR",
            "boxes": 1,
            "character_id": "labubu-rose",
            "idempotency_key": "rec-ssr",
        },
        headers=clean,
    )
    assert r_ssr.status_code == 200, r_ssr.text
    assert r_ssr.json()["results"][0]["rarity"] in {"SSR", "UR"}

    r_ur = client.post(
        "/api/v1/blindbox/recycle",
        json={"rarity": "UR", "boxes": 1, "idempotency_key": "rec-ur"},
        headers=clean,
    )
    assert r_ur.status_code in (400, 422)


def test_recycle_idempotent(client, clean):
    uid = _clean_uid(clean)
    with db.tx() as conn:
        conn.execute(
            "INSERT INTO blindbox_owned(user_id, character_id, count, first_at) VALUES (?,?,6,?)",
            (uid, "labubu-peach", "2026-01-01T00:00:00"),
        )

    body = {
        "rarity": "R",
        "boxes": 1,
        "character_id": "labubu-peach",
        "idempotency_key": "rec-idem-1",
    }
    first = client.post("/api/v1/blindbox/recycle", json=body, headers=clean)
    assert first.status_code == 200, first.text
    d1 = first.json()
    assert d1["replayed"] is False

    second = client.post("/api/v1/blindbox/recycle", json=body, headers=clean)
    assert second.status_code == 200, second.text
    d2 = second.json()
    assert d2["replayed"] is True
    assert d2["results"] == d1["results"]
    assert d2["consumed"] == d1["consumed"]
    assert d2["gallery"] == d1["gallery"]


def test_recycle_validation_and_does_not_touch_tickets_or_pity(client, clean):
    uid = _clean_uid(clean)
    with db.tx() as conn:
        conn.execute(
            "INSERT INTO blindbox_owned(user_id, character_id, count, first_at) VALUES (?,?,4,?)",
            (uid, "labubu-classic", "2026-01-01T00:00:00"),
        )
        conn.execute(
            "INSERT INTO blindbox_owned(user_id, character_id, count, first_at) VALUES (?,?,5,?)",
            (uid, "labubu-sky", "2026-01-01T00:00:00"),
        )
        conn.execute(
            "UPDATE users SET blindbox_tickets=8, bb_pity_sr=6, bb_pity_ssr=19 WHERE id=?",
            (uid,),
        )

    # 1) 副本不足（N 级只有 4 个，不够 5 个）
    r_short = client.post(
        "/api/v1/blindbox/recycle",
        json={"rarity": "N", "boxes": 1, "idempotency_key": "rec-short"},
        headers=clean,
    )
    assert r_short.status_code == 400
    assert "副本不足" in r_short.json()["detail"]

    # 2) 跨稀有度指定角色（选 N 档却传 R 级角色）
    r_mismatch = client.post(
        "/api/v1/blindbox/recycle",
        json={
            "rarity": "N",
            "boxes": 1,
            "character_id": "labubu-sky",
            "idempotency_key": "rec-mismatch",
        },
        headers=clean,
    )
    assert r_mismatch.status_code == 400
    assert "稀有度不匹配" in r_mismatch.json()["detail"]

    # 3) 超 10 盒
    r_over = client.post(
        "/api/v1/blindbox/recycle",
        json={"rarity": "R", "boxes": 11, "idempotency_key": "rec-over"},
        headers=clean,
    )
    assert r_over.status_code == 422

    # 4) 正常 R 级回炉 1 盒，验证盲盒券与保底完全不变
    r_ok = client.post(
        "/api/v1/blindbox/recycle",
        json={
            "rarity": "R",
            "boxes": 1,
            "character_id": "labubu-sky",
            "idempotency_key": "rec-r-ok",
        },
        headers=clean,
    )
    assert r_ok.status_code == 200, r_ok.text
    d = r_ok.json()
    assert d["results"][0]["rarity"] in {"R", "SR", "SSR", "UR"}
    assert d["tickets"] == 8
    assert d["pity"]["pity_sr"] == 6
    assert d["pity"]["pity_ssr"] == 19
    with db.ro() as conn:
        row = conn.execute(
            "SELECT blindbox_tickets, bb_pity_sr, bb_pity_ssr FROM users WHERE id=?",
            (uid,),
        ).fetchone()
    assert (row["blindbox_tickets"], row["bb_pity_sr"], row["bb_pity_ssr"]) == (8, 6, 19)
