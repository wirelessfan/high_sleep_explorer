"""学习心得体会专栏完整性检验：索引、路由分发、章节数对齐、双端响应式 SVG 插图。"""
import json
import re
import subprocess
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def _load_essays():
    out = subprocess.check_output(
        [
            "node",
            "--input-type=module",
            "-e",
            "import { ESSAYS } from './web/js/essays.js'; console.log(JSON.stringify(ESSAYS));",
        ],
        cwd=ROOT,
        text=True,
        encoding="utf-8",
    )
    return json.loads(out)


def test_all_essays_dispatched_and_illustrated():
    essays = _load_essays()
    assert len(essays) >= 6
    slugs = [e["slug"] for e in essays]
    assert len(slugs) == len(set(slugs)), "slug 必须唯一"

    router_src = (ROOT / "web/js/views/essays.js").read_text(encoding="utf-8")
    for e in essays:
        if not e.get("ready"):
            continue
        slug = e["slug"]
        assert f"'{slug}'" in router_src or f'"{slug}"' in router_src, f"{slug} 未接入 views/essays.js"
        article_path = ROOT / "web/js/views" / f"{slug}-article.js"
        assert article_path.exists(), f"缺少文章模块 {article_path.name}"
        src = article_path.read_text(encoding="utf-8")

        h2_count = len(re.findall(r"<h2>.*?</h2>", src))
        assert h2_count == len(e["sections"]), (
            f"{slug} 正文 h2 ({h2_count}) 与 essays.js sections ({len(e['sections'])}) 数量不一致"
        )

        wide_n = src.count('class="fig-wide"')
        narrow_n = src.count('class="fig-narrow"')
        assert wide_n >= 2 and wide_n == narrow_n, f"{slug} 宽/窄 SVG 插图必须成对且 >= 2 组"

        svgs = re.findall(r"<svg[\s\S]*?</svg>", src)
        assert len(svgs) == wide_n + narrow_n
        for svg in svgs:
            ET.fromstring(svg)

        # 不应残留未转义的 LaTeX $...$（排除 JS 模板插值 ${...}）
        m_html = re.search(r"const ARTICLE_HTML = `([\s\S]*?)`;", src)
        html_part = m_html.group(1) if m_html else src
        assert not re.search(r"\$(?!\{)[^$\n]{3,}\$", html_part), f"{slug} 残留未转换的 LaTeX 公式"
