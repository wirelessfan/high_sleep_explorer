"""例题精讲「巩固小测」接口：获取题目与服务端判分发分。"""
from __future__ import annotations

import json
import sqlite3
from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, StrictInt

from app import content_loader, db
from app.routers.session import current_user
from app.services import events

router = APIRouter(tags=["examples"])


class ExampleQuizAnswerIn(BaseModel):
    question_id: str = Field(min_length=1, max_length=80)
    picked: StrictInt = Field(ge=0, le=10)


def _example_entry(example_id: str) -> tuple[dict, int]:
    cfg = content_loader.examples_quiz()
    ex = (cfg.get("examples") or {}).get(example_id)
    if not ex:
        raise HTTPException(status_code=404, detail="例题巩固小测不存在")
    pts = int(cfg.get("points_per_question", 30))
    return ex, pts


def _completed_map(
    conn: sqlite3.Connection, user_id: str, example_id: str, default_pts: int,
) -> dict[str, int]:
    """返回该用户在本例题已答对的 {question_id: awarded_points} 映射。"""
    prefix = events.scope(user_id, f"example_quiz:{example_id}:")
    rows = conn.execute(
        "SELECT key, payload FROM events WHERE user_id=? AND kind='example_quiz'",
        (user_id,),
    ).fetchall()
    done: dict[str, int] = {}
    for r in rows:
        key = r["key"] or ""
        if not key.startswith(prefix):
            continue
        qid = key[len(prefix):]
        pts = default_pts
        if r["payload"]:
            try:
                pts = int(json.loads(r["payload"]).get("points", default_pts))
            except (ValueError, TypeError, AttributeError):
                pts = default_pts
        done[qid] = pts
    return done


@router.get("/examples/{example_id}/quiz")
def get_example_quiz(example_id: str, user: sqlite3.Row = Depends(current_user)):
    ex, pts = _example_entry(example_id)
    questions = ex.get("questions") or []
    with db.ro() as conn:
        done = _completed_map(conn, user["id"], example_id, pts)

    out_questions = []
    completed_count = 0
    earned_points = 0
    for q in questions:
        qid = q["id"]
        is_done = qid in done
        awarded = done[qid] if is_done else 0
        if is_done:
            completed_count += 1
            earned_points += awarded
        out_questions.append({
            "id": qid,
            "tag": q.get("tag", ""),
            "stem": q["stem"],
            "options": q["options"],
            "completed": is_done,
            "awarded_points": awarded,
            "answer": q["answer"] if is_done else None,
            "explain": q["explain"] if is_done else None,
        })

    total_count = len(questions)
    return {
        "example_id": example_id,
        "points_per_question": pts,
        "completed_count": completed_count,
        "total_count": total_count,
        "earned_points": earned_points,
        "total_points_possible": total_count * pts,
        "questions": out_questions,
    }


@router.post("/examples/{example_id}/quiz/answer")
def answer_example_quiz(
    example_id: str,
    body: ExampleQuizAnswerIn,
    user: sqlite3.Row = Depends(current_user),
):
    ex, pts = _example_entry(example_id)
    questions = ex.get("questions") or []
    q = next((item for item in questions if item["id"] == body.question_id), None)
    if not q:
        raise HTTPException(status_code=404, detail="题目不存在")
    options = q.get("options") or []
    if not (0 <= body.picked < len(options)):
        raise HTTPException(status_code=400, detail="选项超出范围")

    correct = body.picked == q["answer"]
    if not correct:
        with db.ro() as conn:
            row = conn.execute("SELECT points FROM users WHERE id=?", (user["id"],)).fetchone()
            total_points = int(row["points"]) if row else 0
            done = _completed_map(conn, user["id"], example_id, pts)
        return {
            "correct": False,
            "question_id": q["id"],
            "picked": body.picked,
            "points_awarded": 0,
            "already_awarded": False,
            "explain": q["explain"],
            "total_points": total_points,
            "completed_count": sum(1 for item in questions if item["id"] in done),
            "total_count": len(questions),
        }

    with db.tx() as conn:
        first = events.log(
            conn,
            user["id"],
            f"example_quiz:{example_id}:{q['id']}",
            "example_quiz",
            {"example_id": example_id, "question_id": q["id"], "points": pts},
        )
        if first:
            conn.execute(
                "UPDATE users SET points = points + ?, last_seen = ? WHERE id = ?",
                (pts, date.today().isoformat(), user["id"]),
            )
            points_awarded = pts
            already_awarded = False
        else:
            points_awarded = 0
            already_awarded = True

        row = conn.execute("SELECT points FROM users WHERE id=?", (user["id"],)).fetchone()
        total_points = int(row["points"]) if row else 0
        done = _completed_map(conn, user["id"], example_id, pts)

    return {
        "correct": True,
        "question_id": q["id"],
        "picked": body.picked,
        "answer": q["answer"],
        "explain": q["explain"],
        "points_awarded": points_awarded,
        "already_awarded": already_awarded,
        "total_points": total_points,
        "completed_count": sum(1 for item in questions if item["id"] in done),
        "total_count": len(questions),
    }
