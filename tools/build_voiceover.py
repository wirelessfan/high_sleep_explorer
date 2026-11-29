"""离线神经配音生成脚本：把 chemistry-anim-data.js 中全部配音稿合成柔和 MP3 + 逐句时间戳 JSON。

用法：
    .venv/Scripts/python.exe tools/build_voiceover.py
    .venv/Scripts/python.exe tools/build_voiceover.py --units ionic redox
    .venv/Scripts/python.exe tools/build_voiceover.py --voice zh-CN-XiaoxiaoNeural --rate -6%

输出目录：
    assets/audio/chem/<unit_id>-s<1..5>.mp3
    assets/audio/chem/manifest.json   # 各幕真实音频时长 + 逐句/逐词时间戳，供前端声画精准卡点
"""
from __future__ import annotations

import argparse
import asyncio
import json
import re
import subprocess
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "assets" / "audio" / "chem"

DEFAULT_VOICE = "zh-CN-XiaoxiaoNeural"
DEFAULT_RATE = "-6%"
DEFAULT_PITCH = "-1Hz"


def load_units() -> list[dict]:
    out = subprocess.check_output(
        [
            "node",
            "--input-type=module",
            "-e",
            "import { CHEM_UNITS } from './web/js/chemistry-anim-data.js'; console.log(JSON.stringify(CHEM_UNITS));",
        ],
        cwd=ROOT,
        text=True,
        encoding="utf-8",
    )
    return json.loads(out)


def split_sentences(text: str) -> list[str]:
    parts = [p.strip() for p in re.split(r"(?<=[。！？；])", text.strip()) if p.strip()]
    return parts or [text.strip()]


def build_cues_from_words(text: str, words: list[dict], total_sec: float) -> list[dict]:
    """把 edge-tts 返回的词级时间戳聚合成流畅的逐句字幕线索 [{start, end, text}]。"""
    sents = split_sentences(text)
    if not words:
        # 若服务未下发 WordBoundary，按字符数比例切分
        total_chars = max(1, sum(len(s) for s in sents))
        cur = 0.0
        cues = []
        for s in sents:
            dur = total_sec * (len(s) / total_chars)
            cues.append({"start": round(cur, 2), "end": round(cur + dur, 2), "text": s})
            cur += dur
        return cues

    cues = []
    w_idx = 0
    for s in sents:
        target = re.sub(r"[\s，。！？、；：“”‘’（）()—\-]", "", s)
        start = None
        end = None
        acc = ""
        while w_idx < len(words):
            w = words[w_idx]
            wt = re.sub(r"[\s，。！？、；：“”‘’（）()—\-]", "", w["text"])
            if start is None:
                start = w["start"]
            end = w["end"]
            acc += wt
            w_idx += 1
            if len(acc) >= len(target):
                break
        if start is None:
            prev_end = cues[-1]["end"] if cues else 0.0
            start, end = prev_end, max(prev_end + 1.0, total_sec)
        cues.append({"start": round(start, 2), "end": round(end, 2), "text": s})
    if cues and total_sec > cues[-1]["end"]:
        cues[-1]["end"] = round(total_sec, 2)
    return cues


async def synth_one(text: str, out_mp3: Path, voice: str, rate: str, pitch: str) -> dict:
    comm = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
    words: list[dict] = []
    audio_chunks: list[bytes] = []
    async for chunk in comm.stream():
        ctype = chunk.get("type")
        if ctype == "audio":
            audio_chunks.append(chunk["data"])
        elif ctype in ("WordBoundary", "SentenceBoundary"):
            offset = chunk.get("offset", 0) / 1e7
            duration = chunk.get("duration", 0) / 1e7
            words.append({
                "start": offset,
                "end": offset + duration,
                "text": chunk.get("text", ""),
            })
    if not audio_chunks:
        raise RuntimeError(f"未收到音频流: {out_mp3.name}")
    out_mp3.write_bytes(b"".join(audio_chunks))

    # 用音频边界或 MP3 码率估算总时长（edge-tts 输出恒定 48kbps 24kHz mono MP3）
    byte_len = out_mp3.stat().st_size
    est_dur = byte_len * 8 / 48000.0
    max_word_end = max((w["end"] for w in words), default=0.0)
    duration = round(max(est_dur, max_word_end), 2)
    cues = build_cues_from_words(text, words, duration)
    return {
        "file": f"/assets/audio/chem/{out_mp3.name}",
        "bytes": byte_len,
        "duration": duration,
        "cues": cues,
    }


async def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--units", nargs="*", default=None)
    parser.add_argument("--voice", default=DEFAULT_VOICE)
    parser.add_argument("--rate", default=DEFAULT_RATE)
    parser.add_argument("--pitch", default=DEFAULT_PITCH)
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    manifest_path = OUT_DIR / "manifest.json"
    manifest: dict = {"voice": args.voice, "rate": args.rate, "units": {}}
    if manifest_path.exists():
        try:
            old = json.loads(manifest_path.read_text(encoding="utf-8"))
            if isinstance(old, dict) and isinstance(old.get("units"), dict):
                manifest["units"] = old["units"]
        except Exception:
            pass

    units = load_units()
    selected = set(args.units) if args.units else None

    for u in units:
        uid = u["id"]
        if selected and uid not in selected:
            continue
        unit_entry: list[dict] = []
        for idx, sc in enumerate(u["scenes"], 1):
            mp3 = OUT_DIR / f"{uid}-s{idx}.mp3"
            existing = (manifest["units"].get(uid) or [])
            if not args.force and mp3.exists() and len(existing) >= idx and existing[idx - 1].get("bytes") == mp3.stat().st_size:
                print(f"SKIP {mp3.name} ({mp3.stat().st_size}B)")
                unit_entry.append(existing[idx - 1])
                continue
            info = await synth_one(sc["voice"], mp3, args.voice, args.rate, args.pitch)
            print(f"OK   {mp3.name} ({info['bytes']}B, {info['duration']}s, {len(info['cues'])} cues)")
            unit_entry.append(info)
        manifest["units"][uid] = unit_entry
        manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")

    total_files = sum(len(v) for v in manifest["units"].values())
    total_bytes = sum(x["bytes"] for v in manifest["units"].values() for x in v)
    print(f"\nDONE: {total_files} clips, {total_bytes / 1024 / 1024:.2f} MB -> {manifest_path}")


if __name__ == "__main__":
    asyncio.run(main())
