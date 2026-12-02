"""例题精讲「巩固小测」：权威题库下发、判分发分幂等、抽奖积分联动与异常校验。"""
from datetime import date

import pytest
from starlette.testclient import TestClient

from app import content_loader, db
from app.main import app


@pytest.fixture()
def account(tmp_path, monkeypatch):
    monkeypatch.setattr(db, "DB_PATH", tmp_path / "example_quiz.db")
    content_loader.clear_cache()
    db.init_db()
    with TestClient(app) as client:
        data = client.post("/api/v1/session").json()
        yield client, data, {"Authorization": "Bearer " + data["token"]}


def test_get_quiz_hides_answers_before_completion(account):
    client, _, headers = account
    r = client.get("/api/v1/examples/math-ab-company/quiz", headers=headers)
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["example_id"] == "math-ab-company"
    assert body["points_per_question"] == 30
    assert body["completed_count"] == 0
    assert body["total_count"] == 2
    assert body["earned_points"] == 0
    assert body["total_points_possible"] == 60
    assert len(body["questions"]) == 2
    for q in body["questions"]:
        assert q["completed"] is False
        assert q["awarded_points"] == 0
        assert q["answer"] is None
        assert q["explain"] is None
        assert len(q["options"]) == 4


def test_wrong_answer_does_not_award_and_allows_retry(account):
    client, data, headers = account
    # q1 正确答案索引为 2 (C. D(10))，先故意选错 1
    r = client.post(
        "/api/v1/examples/math-ab-company/quiz/answer",
        headers=headers,
        json={"question_id": "q1", "picked": 1},
    )
    assert r.status_code == 200, r.text
    res = r.json()
    assert res["correct"] is False
    assert res["points_awarded"] == 0
    assert res["already_awarded"] is False
    assert "answer" not in res
    assert res["explain"]
    assert res["total_points"] == data["points"]

    # 仍未完成，允许重新思考后选对
    quiz = client.get("/api/v1/examples/math-ab-company/quiz", headers=headers).json()
    assert quiz["completed_count"] == 0
    assert quiz["questions"][0]["completed"] is False


def test_correct_answer_awards_once_and_links_relax_quota(account):
    client, data, headers = account
    start_points = data["points"]

    # 1. 首次答对第 1 题（answer=2）
    r1 = client.post(
        "/api/v1/examples/math-ab-company/quiz/answer",
        headers=headers,
        json={"question_id": "q1", "picked": 2},
    )
    assert r1.status_code == 200, r1.text
    b1 = r1.json()
    assert b1["correct"] is True
    assert b1["points_awarded"] == 30
    assert b1["already_awarded"] is False
    assert b1["answer"] == 2
    assert b1["explain"]
    assert b1["total_points"] == start_points + 30
    assert b1["completed_count"] == 1
    assert b1["total_count"] == 2

    # 2. 重复提交第 1 题正确答案：幂等不重复发分
    r1_dup = client.post(
        "/api/v1/examples/math-ab-company/quiz/answer",
        headers=headers,
        json={"question_id": "q1", "picked": 2},
    )
    assert r1_dup.status_code == 200, r1_dup.text
    b1_dup = r1_dup.json()
    assert b1_dup["correct"] is True
    assert b1_dup["points_awarded"] == 0
    assert b1_dup["already_awarded"] is True
    assert b1_dup["total_points"] == start_points + 30

    # 3. 答对第 2 题（answer=0）：再 +30，累计 +60
    r2 = client.post(
        "/api/v1/examples/math-ab-company/quiz/answer",
        headers=headers,
        json={"question_id": "q2", "picked": 0},
    )
    assert r2.status_code == 200, r2.text
    b2 = r2.json()
    assert b2["correct"] is True
    assert b2["points_awarded"] == 30
    assert b2["already_awarded"] is False
    assert b2["total_points"] == start_points + 60
    assert b2["completed_count"] == 2
    assert b2["total_count"] == 2

    # 4. 刷新再查 GET /quiz：保留全部已完成状态
    quiz = client.get("/api/v1/examples/math-ab-company/quiz", headers=headers).json()
    assert quiz["completed_count"] == 2
    assert quiz["earned_points"] == 60
    assert all(q["completed"] is True for q in quiz["questions"])
    assert all(q["awarded_points"] == 30 for q in quiz["questions"])
    assert quiz["questions"][0]["answer"] == 2
    assert quiz["questions"][1]["answer"] == 0
    assert all(q["explain"] for q in quiz["questions"])

    # 5. 用户库积分同步增加 60
    me = client.get("/api/v1/me", headers=headers).json()
    assert me["points"] == start_points + 60

    # 6. 联动休闲广场抽奖额度：当日 earned_points 计入这 60 分，额外 +6 次普通抽奖
    quota = client.get("/api/v1/relax/quota", headers=headers).json()
    assert quota["date"] == date.today().isoformat()
    assert quota["earned_points"] == 60
    assert quota["bonus"] == 6
    assert quota["total"] == quota["base"] + 6


def test_not_found_and_out_of_range(account):
    client, _, headers = account

    r_bad_ex = client.get("/api/v1/examples/not-exists/quiz", headers=headers)
    assert r_bad_ex.status_code == 404

    r_bad_ex_post = client.post(
        "/api/v1/examples/not-exists/quiz/answer",
        headers=headers,
        json={"question_id": "q1", "picked": 0},
    )
    assert r_bad_ex_post.status_code == 404

    r_bad_q = client.post(
        "/api/v1/examples/math-ab-company/quiz/answer",
        headers=headers,
        json={"question_id": "q999", "picked": 0},
    )
    assert r_bad_q.status_code == 404

    r_oob = client.post(
        "/api/v1/examples/math-ab-company/quiz/answer",
        headers=headers,
        json={"question_id": "q1", "picked": 4},
    )
    assert r_oob.status_code == 400
