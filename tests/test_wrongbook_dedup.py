"""错题本重复题识别与主从标注测试：只突出主记录，重复项打标不删库。"""
import pytest
from starlette.testclient import TestClient

from app import content_loader, db
from app.main import app
from app.services import wrongbook


@pytest.fixture()
def client(tmp_path, monkeypatch):
    dbfile = tmp_path / "test.db"
    monkeypatch.setattr(db, "DB_PATH", dbfile)
    monkeypatch.setenv("LEARN_WB_IMAGES", str(tmp_path / "images"))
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


def test_annotate_duplicates_detects_real_math_format_variants_and_picks_ready_primary():
    """上标 ²/^2、负号 −/-、题型前缀差异的同题应归为一组，且 ready 导入题为主记录。"""
    items = [
        {
            "id": "wq_photo_1",
            "topic_id": "photo-math",
            "topic_title": "📷 拍照错题 · 数学",
            "subject": "math",
            "source": "photo",
            "review_status": "needs_review",
            "status": "open",
            "answer": -1,
            "answer_text": "",
            "explain": "",
            "stem": "题型二 辅助角：将下列式子化成 y=Asin(ωx+φ)+B 形式。(1) f(x) = 2sin x cos x + 2√3 cos²x − √3",
        },
        {
            "id": "wq_photo_2",
            "topic_id": "photo-math",
            "topic_title": "📷 拍照错题 · 数学",
            "subject": "math",
            "source": "photo",
            "review_status": "needs_review",
            "status": "open",
            "answer": -1,
            "answer_text": "",
            "explain": "",
            "stem": "题型二 辅助角：将下列式子化成 y=Asin(ωx+φ)+B 形式。(2) f(x) = √3 sin 2x − 2cos²x − 1",
        },
        {
            "id": "wq_import_1",
            "topic_id": "wb-math-trigonometry",
            "topic_title": "📥 数学 · 三角函数",
            "subject": "math",
            "source": "import",
            "review_status": "ready",
            "status": "open",
            "answer": -1,
            "answer_text": "2sin(2x+π/3)",
            "explain": "二倍角+辅助角公式",
            "stem": "将函数化为 y=A sin(ωx+φ)+B 的形式：f(x)=2 sin x cos x+2√3 cos^2x-√3。",
        },
        {
            "id": "wq_import_2",
            "topic_id": "wb-math-trigonometry",
            "topic_title": "📥 数学 · 三角函数",
            "subject": "math",
            "source": "import",
            "review_status": "ready",
            "status": "open",
            "answer": -1,
            "answer_text": "2sin(2x-π/6)-2",
            "explain": "二倍角+辅助角公式",
            "stem": "将函数化为 y=A sin(ωx+φ)+B 的形式：f(x)=√3 sin 2x-2 cos^2x-1。",
        },
    ]
    wrongbook.annotate_duplicates(items)
    by_id = {x["id"]: x for x in items}

    # 主记录应选中 ready 导入题
    assert by_id["wq_import_1"]["is_duplicate"] is False
    assert by_id["wq_import_1"]["duplicate_count"] == 1
    assert by_id["wq_import_1"]["duplicate_ids"] == ["wq_photo_1"]

    assert by_id["wq_photo_1"]["is_duplicate"] is True
    assert by_id["wq_photo_1"]["duplicate_of"] == "wq_import_1"
    assert by_id["wq_photo_1"]["duplicate_of_title"] == "📥 数学 · 三角函数"

    # (1) 与 (2) 绝不互相误判
    assert by_id["wq_import_2"]["is_duplicate"] is False
    assert by_id["wq_import_2"]["duplicate_ids"] == ["wq_photo_2"]
    assert by_id["wq_photo_2"]["is_duplicate"] is True
    assert by_id["wq_photo_2"]["duplicate_of"] == "wq_import_2"


def test_annotate_duplicates_does_not_merge_variant_numbers_or_function_args():
    """改数变式题、不同函数自变量 f(2) vs f(3)、跨学科题绝不误合并。"""
    items = [
        {"id": "v1", "subject": "physics", "review_status": "ready", "stem": "质量 m=2kg 的物体以初速度 3m/s 匀加速滑行 4s，求位移。"},
        {"id": "v2", "subject": "physics", "review_status": "ready", "stem": "质量 m=5kg 的物体以初速度 3m/s 匀加速滑行 4s，求位移。"},
        {"id": "f1", "subject": "math", "review_status": "ready", "stem": "已知奇函数满足 f(2)=3，求 f(-2) 的值。"},
        {"id": "f2", "subject": "math", "review_status": "ready", "stem": "已知奇函数满足 f(4)=3，求 f(-4) 的值。"},
        {"id": "s1", "subject": "math", "review_status": "ready", "stem": "已知某物理量满足线性变化关系，求最小值。"},
        {"id": "s2", "subject": "physics", "review_status": "ready", "stem": "已知某物理量满足线性变化关系，求最小值。"},
    ]
    wrongbook.annotate_duplicates(items)
    assert all(not x["is_duplicate"] and x["duplicate_count"] == 0 for x in items)


def test_annotate_duplicates_three_way_cluster_picks_single_primary():
    """三条相同题目合并为 1 个主记录 + 2 条重复题目，按答案/解析完整度择优。"""
    stem = "已知角 α 的终边经过点 (-1,2)，求 cos2α + tan(π/4 - α) 的值。"
    items = [
        {"id": "a", "topic_title": "拍照", "subject": "math", "source": "photo",
         "review_status": "needs_review", "answer": -1, "answer_text": "", "explain": "", "stem": stem},
        {"id": "b", "topic_title": "导入无解", "subject": "math", "source": "import",
         "review_status": "ready", "answer": -1, "answer_text": "", "explain": "", "stem": stem},
        {"id": "c", "topic_title": "导入完整", "subject": "math", "source": "import",
         "review_status": "ready", "answer": -1, "answer_text": "-3/5", "explain": "tanα=-2", "stem": stem},
    ]
    wrongbook.annotate_duplicates(items)
    by_id = {x["id"]: x for x in items}
    assert by_id["c"]["is_duplicate"] is False
    assert by_id["c"]["duplicate_count"] == 2
    assert set(by_id["c"]["duplicate_ids"]) == {"a", "b"}
    assert by_id["a"]["is_duplicate"] is True and by_id["a"]["duplicate_of"] == "c"
    assert by_id["b"]["is_duplicate"] is True and by_id["b"]["duplicate_of"] == "c"


def test_get_wrongbook_endpoint_marks_duplicate_items_without_deleting(client, auth):
    """GET /api/v1/wrongbook 返回 duplicate_count 并准确标记主/重复项，同时保留全部条目。"""
    uid = client.get("/api/v1/me", headers=auth).json()["id"]
    with db.tx() as conn:
        conn.execute(
            "INSERT INTO wrong_questions(id,user_id,topic_id,section_id,tier,question_id,skill,stem,"
            "options_json,answer,explain,picked,source,subject,qtype,answer_text,review_status,created_at,last_wrong_at) "
            "VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
            ("wq_main_1", uid, "wb-math-trigonometry", "import", "import", "fp1", "辅助角公式",
             "将函数化为 y=A sin(ωx+φ)+B 的形式：f(x)=√3 sin 2x-2 cos^2x-1。",
             "[]", -1, "二倍角化简", -1, "import", "math", "solution", "2sin(2x-π/6)-2", "ready",
             "2026-11-20", "2026-11-20"),
        )
        conn.execute(
            "INSERT INTO wrong_questions(id,user_id,topic_id,section_id,tier,question_id,skill,stem,"
            "options_json,answer,explain,picked,source,subject,qtype,answer_text,review_status,created_at,last_wrong_at) "
            "VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
            ("wq_dup_1", uid, "photo-math", "photo", "photo", "fp2", "拍照录入",
             "题型二 辅助角：将下列式子化成 y=Asin(ωx+φ)+B 形式。(2) f(x) = √3 sin 2x − 2cos²x − 1",
             "[]", -1, "", -1, "photo", "math", "solution", "", "needs_review",
             "2026-11-28", "2026-11-28"),
        )

    r = client.get("/api/v1/wrongbook", headers=auth)
    assert r.status_code == 200
    d = r.json()
    assert d["duplicate_count"] == 1
    assert len(d["items"]) == 2
    by_id = {x["id"]: x for x in d["items"]}
    assert by_id["wq_main_1"]["is_duplicate"] is False
    assert by_id["wq_main_1"]["duplicate_count"] == 1
    assert by_id["wq_dup_1"]["is_duplicate"] is True
    assert by_id["wq_dup_1"]["duplicate_of"] == "wq_main_1"
    assert "三角函数" in by_id["wq_dup_1"]["duplicate_of_title"]
