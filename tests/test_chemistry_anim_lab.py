"""化学微观动画与有声导读馆：体系结构、3–5 分钟时长、配音文案、思维导图与资源链接检验。"""
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def _load_chem_units():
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


def _load_labs_config():
    out = subprocess.check_output(
        [
            "node",
            "--input-type=module",
            "-e",
            "import { LABS_BY_SUBJECT, LAB_ZONE_TITLE } from './web/js/labs-config.js'; "
            "console.log(JSON.stringify({ labs: LABS_BY_SUBJECT, titles: LAB_ZONE_TITLE }));",
        ],
        cwd=ROOT,
        text=True,
        encoding="utf-8",
    )
    return json.loads(out)


def test_chemistry_units_systematic_duration_and_voice():
    units = _load_chem_units()
    assert len(units) == 7
    assert [u["order"] for u in units] == [1, 2, 3, 4, 5, 6, 7]
    assert len({u["id"] for u in units}) == 7
    assert any(u["id"] == "battery" for u in units)

    for u in units:
        # 每个主题严格控制在 3–5 分钟（180–300 秒）
        assert 180 <= u["durationSec"] <= 300, f"{u['id']} 时长超出 3–5 分钟：{u['durationSec']}s"
        assert len(u["scenes"]) == 5
        assert sum(s["sec"] for s in u["scenes"]) == u["durationSec"], f"{u['id']} 分幕时长之和与总时长不符"
        for sc in u["scenes"]:
            assert len(sc["caption"].strip()) >= 15
            assert len(sc["voice"].strip()) >= 40, f"{u['id']} {sc['title']} 配音稿过短"

        # 思维导读总结完整
        mm = u["mindmap"]
        assert mm["center"].strip()
        assert len(mm["branches"]) == 4
        for b in mm["branches"]:
            assert b["title"].strip() and len(b["items"]) >= 2
        assert len(u["formulas"]) >= 3
        assert len(u["pitfalls"]) >= 3

        # 配套视频/仿真/站内链接合法且无假链接
        assert len(u["resources"]) >= 3
        kinds = {r["kind"] for r in u["resources"]}
        assert "video" in kinds and "sim" in kinds and "internal" in kinds
        for r in u["resources"]:
            if r["kind"] == "internal":
                assert r["route"].startswith("#/")
            else:
                assert r["url"].startswith("https://")
                assert "BV1" not in r["url"], "禁止硬编码可能失效的 BV 号"


def test_chemistry_lab_wired_into_config_and_router():
    cfg = _load_labs_config()
    chem_labs = cfg["labs"]["chemistry"]
    assert any(x["route"] == "#/chemistry-anim" for x in chem_labs)
    assert "chemistry" in cfg["titles"]

    app_src = (ROOT / "web/js/app.js").read_text(encoding="utf-8")
    assert "renderChemistryAnimLab" in app_src
    assert "route('/chemistry-anim', renderChemistryAnimLab)" in app_src


def test_xiaoxiao_voiceover_manifest_and_mp3_files_exist():
    """验证全部 6 单元 × 5 幕的 Xiaoxiao 柔和配音 MP3 与逐句时间戳真实落盘且非空。"""
    manifest_path = ROOT / "assets/audio/chem/manifest.json"
    assert manifest_path.exists(), "缺少配音清单 assets/audio/chem/manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    assert "Xiaoxiao" in manifest["voice"]

    units = _load_chem_units()
    for u in units:
        clips = manifest["units"].get(u["id"])
        assert isinstance(clips, list) and len(clips) == len(u["scenes"]), f"{u['id']} 缺少配音切片"
        for idx, clip in enumerate(clips, 1):
            mp3 = ROOT / clip["file"].lstrip("/")
            assert mp3.exists(), f"缺少音频文件 {mp3}"
            assert mp3.stat().st_size > 20000, f"音频文件过小异常：{mp3}"
            assert clip["duration"] >= 10.0
            assert isinstance(clip["cues"], list) and len(clip["cues"]) >= 2, f"{u['id']}-s{idx} 缺少逐句时间戳"
            for cue in clip["cues"]:
                assert cue["end"] >= cue["start"] >= 0 and cue["text"].strip()


def test_pro_scenes_and_yunyang_voice_cover_all_seven_units():
    pro_src = (ROOT / "web/js/chem-pro-scenes.js").read_text(encoding="utf-8")
    for fn in (
        "drawMolePro", "drawIonicPro", "drawRedoxPro",
        "drawPeriodicPro", "drawEquilibriumPro", "drawOrganicPro", "drawBatteryPro",
    ):
        assert fn in pro_src, f"缺少进阶精装渲染函数 {fn}"

    manifest = json.loads((ROOT / "assets/audio/chem/manifest.json").read_text(encoding="utf-8"))
    assert "Yunyang" in manifest.get("proVoice", "")
    all_uids = [u["id"] for u in _load_chem_units()]
    assert len(all_uids) == 7
    for uid in all_uids:
        pro_clips = manifest.get("proUnits", {}).get(uid)
        assert isinstance(pro_clips, list) and len(pro_clips) == 5, f"{uid} 缺少高二深度专业配音"
        for clip in pro_clips:
            mp3 = ROOT / clip["file"].lstrip("/")
            assert mp3.exists() and mp3.stat().st_size > 20000
            assert len(clip["cues"]) >= 2
