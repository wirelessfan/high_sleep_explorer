/* 学习心得体会专栏：长文公共样式与渲染壳（目录锚点、阅读进度条、上下篇导航、A4 打印适配） */

import { el } from '../ui.js';
import { navigate } from '../router.js';
import { COLUMN, essayBySlug, essayNeighbors, countChars } from '../essays.js';

export const ARTICLE_CSS = `
.ig-wrap{display:flex;flex-direction:column;gap:14px}
.ig-doc{background:#fff;border:1px solid var(--line);border-radius:18px;padding:24px 22px 30px;color:#2f2a26;line-height:1.85;font-size:15px;overflow-wrap:break-word}
.ig-doc h2{font-size:21px;font-weight:900;margin:28px 0 12px;color:#1e293b;padding-bottom:6px;border-bottom:2px solid #f1e6d6;line-height:1.35}
.ig-doc h2:first-of-type{margin-top:16px}
.ig-doc h3{font-size:16px;font-weight:800;margin:18px 0 8px;color:#334155}
.ig-doc p{margin:0 0 13px;color:#3f3a36}
.ig-doc ul,.ig-doc ol{margin:0 0 14px;padding-left:22px;color:#3f3a36}
.ig-doc li{margin-bottom:7px}
.ig-doc code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;background:#f8f3eb;color:#1e3a8a;padding:1px 5px;border-radius:5px}
.ig-hero{padding-bottom:18px;border-bottom:1px solid #efe4d3;margin-bottom:8px}
.ig-kicker{font-size:12px;font-weight:800;color:#0f766e;letter-spacing:.06em;margin-bottom:6px}
.ig-title{margin:0 0 10px;font-size:26px;font-weight:900;line-height:1.25;color:#111827}
.ig-lead{margin:0;font-size:14.5px;color:#64748b;line-height:1.75}
.ig-quote{margin:16px 0;padding:13px 16px;border-left:4px solid #0f766e;background:#f0fdfa;border-radius:0 12px 12px 0;font-size:14.5px;font-weight:700;color:#134e4a}
.ig-fig{margin:18px 0;padding:14px;border:1px solid #efe4d3;border-radius:14px;background:#fcfaf5;break-inside:avoid}
.ig-fig svg{display:block;width:100%;height:auto}
.ig-cap{margin-top:8px;font-size:12px;color:#78716c;text-align:center}
.ig-box{margin:16px 0;padding:15px 16px;border-radius:14px;background:linear-gradient(135deg,#fffbeb 0%,#f0fdf4 100%);border:1px solid #fde68a;break-inside:avoid}
.ig-box h3{margin-top:0;color:#92400e}
.ig-appendix{margin-top:26px;padding:18px;border-radius:16px;background:#f8fafc;border:1px solid #cbd5e1;break-inside:avoid}
.ig-appendix h2{margin-top:0;border-bottom-color:#cbd5e1;color:#0f766e}
.ig-crumb{display:flex;gap:6px;align-items:center;font-size:11.5px;font-weight:700;color:#a3928a;padding:0 3px}
.ig-crumb b{color:#b45309;font-weight:900}
.ig-meta{display:flex;gap:7px;flex-wrap:wrap;align-items:center;font-size:11px;color:#a3928a;padding:0 3px}
.ig-meta .sep{width:3px;height:3px;border-radius:50%;background:#d9c8b4}
.ig-toc{display:flex;gap:6px;flex-wrap:wrap;padding:2px 3px 4px}
.ig-toc button{flex:0 0 auto;font-size:11.5px;font-weight:700;color:#6b5b52;background:#fff;
  border:1px solid #f0e4d4;border-radius:999px;padding:5px 11px;white-space:nowrap}
.ig-toc button:active{background:#fff7e6;border-color:#f5dfbc}
.ig-fig .fig-wide{display:block}
.ig-fig .fig-narrow{display:none}
.ig-next{display:flex;flex-direction:column;gap:8px}
.ig-next .card{display:block;padding:13px 15px;border-radius:16px;background:#fff;border:1px solid var(--line)}
.ig-progress{position:fixed;top:0;left:0;right:0;height:3px;z-index:60;pointer-events:none}
.ig-progress i{display:block;height:100%;width:0;border-radius:0 3px 3px 0;
  background:linear-gradient(90deg,#f59e0b,#0f766e);transition:width .08s linear}
@media (max-width:560px){
  .ig-doc{padding:20px 16px 26px;font-size:15.5px}
  .ig-title{font-size:23px}
  .ig-doc h2{font-size:19px}
  .ig-fig{padding:10px 6px}
  .ig-quote{padding:12px 13px}
  .ig-appendix{padding:14px 10px}
  .ig-fig .fig-wide{display:none}
  .ig-fig .fig-narrow{display:block}
}
@media print{
  @page{size:A4;margin:14mm 14mm}
  body{background:#fff !important}
  .tabbar,.ig-noprint,.topbar,.ig-toc,.ig-meta,.ig-crumb,.ig-progress{display:none !important}
  .ig-fig .fig-wide{display:block !important}
  .ig-fig .fig-narrow{display:none !important}
  .view{max-width:none !important;padding:0 !important;margin:0 !important}
  .ig-doc{border:none !important;box-shadow:none !important;padding:0 !important;font-size:11.5pt;line-height:1.7}
  .ig-title{font-size:20pt}
  .ig-doc h2{font-size:14pt;page-break-after:avoid}
  .ig-fig,.ig-box,.ig-appendix,.ig-quote{break-inside:avoid;page-break-inside:avoid}
}
`;

export function renderEssayArticle(view, { slug, shortTitle, orderNo, html, ctaLabel = '🧪 去逛互动实验室', ctaRoute = '#/experiments' }) {
  const essay = essayBySlug(slug) || {};
  const { prev, next } = essayNeighbors(slug);
  const chars = countChars(html);
  const minutes = Math.max(1, Math.round(chars / 380));
  const figCount = (html.match(/class="ig-fig"/g) || []).length;

  const root = el('div', { class: 'ig-wrap' });
  const st = document.createElement('style');
  st.textContent = ARTICLE_CSS;
  root.appendChild(st);

  root.appendChild(el('div', { class: 'topbar ig-noprint' }, [
    el('button', { class: 'back', text: '‹', onclick: () => navigate(COLUMN.route) }),
    el('div', { style: 'flex:1;min-width:0' }, [
      el('h1', { text: shortTitle || essay.title || '学习心得' }),
      el('div', { class: 'sub', text: '带插图 · 支持一键打印或另存为 PDF' }),
    ]),
    el('button', { class: 'btn sm', text: '🖨️ 打印', onclick: () => window.print() }),
  ]));

  root.appendChild(el('div', { class: 'ig-crumb ig-noprint' }, [
    el('a', { href: COLUMN.route, text: '📖 学习心得体会' }),
    el('span', { text: '›' }),
    el('b', { text: `第 ${orderNo} 篇` }),
  ]));

  root.appendChild(el('div', { class: 'ig-meta ig-noprint' }, [
    el('span', { text: essay.date || '' }),
    el('span', { class: 'sep' }),
    el('span', { text: `约 ${chars} 字 · 阅读 ${minutes} 分钟` }),
    el('span', { class: 'sep' }),
    el('span', { text: `${(essay.sections || []).length} 个章节 · ${figCount} 张原创插图` }),
  ]));

  const doc = el('article', { class: 'ig-doc', html });

  const toc = el('div', { class: 'ig-toc ig-noprint' });
  doc.querySelectorAll('h2').forEach((h, i) => {
    const id = `ig-s${i + 1}`;
    h.id = id;
    const short = (essay.sections || [])[i];
    const label = short || (h.textContent || '').trim().replace(/^[一二三四五六七八九十]+、/, '');
    toc.appendChild(el('button', {
      text: `${i + 1}. ${label}`,
      onclick: () => {
        const target = doc.querySelector(`#${id}`);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      },
    }));
  });
  if (toc.children.length) root.appendChild(toc);

  root.appendChild(doc);

  const nav = el('div', { class: 'ig-next ig-noprint' });
  nav.appendChild(el('div', { class: 'card' }, [
    el('div', { style: 'font-size:12px;font-weight:900;color:#b45309', text: next ? '下一篇' : '下一篇在路上' }),
    el('div', {
      style: 'font-size:13px;font-weight:800;margin-top:4px;color:#1f2937;line-height:1.5',
      text: next ? next.title : '想先看哪一篇？到许愿墙点个题，写得最多的主题先动笔。',
    }),
    el('div', { class: 'row', style: 'gap:8px;margin-top:10px;flex-wrap:wrap' }, [
      next
        ? el('button', { class: 'btn sm', text: '继续读 →', onclick: () => navigate(next.route) })
        : el('button', { class: 'btn sm', text: '💌 去点题', onclick: () => navigate('#/wishes') }),
      prev ? el('button', { class: 'btn sm ghost', text: '← 上一篇', onclick: () => navigate(prev.route) }) : null,
      el('button', { class: 'btn sm ghost', text: '📖 回到专栏首页', onclick: () => navigate(COLUMN.route) }),
    ]),
  ]));
  root.appendChild(nav);

  root.appendChild(el('div', { class: 'row-between ig-noprint', style: 'gap:8px;flex-wrap:wrap' }, [
    el('button', { class: 'btn sm ghost', text: ctaLabel, onclick: () => navigate(ctaRoute) }),
    el('button', { class: 'btn sm', text: '📝 留一段共读感想 →', onclick: () => navigate('#/feedback') }),
  ]));

  const bar = el('div', { class: 'ig-progress ig-noprint' }, [el('i')]);
  const fill = bar.firstChild;
  const onScroll = () => {
    if (!doc.isConnected) return;
    const top = doc.getBoundingClientRect().top + window.scrollY;
    const h = doc.offsetHeight || 0;
    const span = Math.max(1, h - window.innerHeight * 0.45);
    const p = Math.max(0, Math.min(1, (window.scrollY + window.innerHeight * 0.28 - top) / span));
    fill.style.width = `${(p * 100).toFixed(1)}%`;
  };

  view.innerHTML = '';
  view.appendChild(root);
  document.body.appendChild(bar);
  window.addEventListener('scroll', onScroll, { passive: true });
  requestAnimationFrame(() => { onScroll(); requestAnimationFrame(onScroll); });

  return () => {
    window.removeEventListener('scroll', onScroll);
    bar.remove();
  };
}
