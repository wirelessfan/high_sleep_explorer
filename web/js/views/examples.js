/* 学科「例题精讲」栏目：列表页 + 详情页路由分发 */

import { el, SUBJECT_CLASS, SUBJECT_COLOR } from '../ui.js';
import { navigate } from '../router.js';
import { EXAMPLE_SUBJECTS, examplesOf } from '../examples-config.js';

const EXAMPLES_LIST_CSS = `
.exl-wrap{display:flex;flex-direction:column;gap:12px}
.exl-hero{position:relative;overflow:hidden;padding:18px 16px 16px;border-radius:20px;
  background:linear-gradient(138deg,#fff8eb 0%,#fffdf8 52%,#f2f7ff 100%);
  border:1px solid #f3e3c9;box-shadow:0 12px 30px -22px rgba(120,80,30,.48)}
.exl-hero::after{content:"";position:absolute;right:-42px;top:-48px;width:150px;height:150px;border-radius:50%;
  background:radial-gradient(circle at 40% 40%,rgba(245,158,11,.24),rgba(245,158,11,0) 70%);pointer-events:none}
.exl-kicker{font-size:10.5px;font-weight:800;letter-spacing:.16em;color:#b45309;text-transform:uppercase}
.exl-title{font-size:22px;font-weight:900;letter-spacing:-.02em;color:#2b1f18;margin:5px 0 6px;line-height:1.25}
.exl-sub{font-size:12.5px;line-height:1.7;color:#6b5b52;margin:0}
.exl-pills{display:flex;gap:8px;flex-wrap:wrap}
.exl-pill{flex:1 1 0;min-width:92px;display:inline-flex;align-items:center;justify-content:center;gap:6px;
  min-height:40px;padding:6px 10px;border-radius:999px;background:var(--card);border:1px solid var(--line);
  font-size:13px;font-weight:800;color:var(--ink-2);transition:transform .12s ease,background .15s ease,color .15s ease}
.exl-pill:active{transform:scale(.97)}
.exl-pill .cnt{font-size:11px;font-weight:800;padding:1px 7px;border-radius:999px;
  background:#faf4ea;color:var(--ink-3);font-variant-numeric:tabular-nums}
.exl-pill.active{background:var(--sc,#f59e0b);border-color:var(--sc,#f59e0b);color:#fff;
  box-shadow:0 8px 18px -12px var(--sc,#f59e0b)}
.exl-pill.active .cnt{background:rgba(255,255,255,.24);color:#fff}
.exl-subj-bar{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:16px;
  background:var(--card);border:1px solid var(--line)}
.exl-subj-ico{width:36px;height:36px;border-radius:11px;display:grid;place-items:center;font-size:18px;
  background:#fffaf2;border:1px solid #f3e9d9;flex:0 0 auto}
.exl-card{position:relative;display:flex;flex-direction:column;gap:8px;padding:16px 16px 15px;
  border-radius:18px;background:var(--card);border:1px solid var(--line);
  box-shadow:var(--shadow);cursor:pointer;transition:transform .12s ease,border-color .15s ease}
.exl-card:active{transform:scale(.988)}
.exl-card-top{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.exl-card h3{margin:0;font-size:16px;font-weight:900;line-height:1.4;color:#1f2937}
.exl-card .subline{font-size:12.5px;font-weight:700;color:#92400e;line-height:1.5}
.exl-card .sum{font-size:12.5px;color:#6b5b52;line-height:1.7}
.exl-tags{display:flex;gap:5px;flex-wrap:wrap;margin-top:2px}
.exl-tag{font-size:10.5px;font-weight:700;color:#7c6a5e;background:#faf4ea;border:1px solid #f0e4d4;
  border-radius:999px;padding:2px 8px}
.exl-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;
  padding-top:8px;margin-top:2px;border-top:1px solid var(--line-2);font-size:11.5px;color:#a3928a}
.exl-go{font-size:12.5px;font-weight:800;color:#2563eb}
.exl-empty{padding:22px 18px;border-radius:18px;background:linear-gradient(140deg,#fffdf8,#f8fafc);
  border:1px dashed #e5d4bc;text-align:center}
.exl-empty .ico{font-size:32px;line-height:1.2}
.exl-empty .ttl{font-size:15.5px;font-weight:900;color:var(--ink);margin-top:8px}
.exl-empty .dsc{font-size:12.5px;color:var(--ink-2);line-height:1.7;margin-top:6px;max-width:420px;margin-left:auto;margin-right:auto}
.exl-empty .acts{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:14px}
`;

function resolveSubject(raw) {
  if (raw && EXAMPLE_SUBJECTS.some((s) => s.id === raw)) return raw;
  return 'math';
}

function exampleCard(item, subj) {
  const subjClass = SUBJECT_CLASS[subj.id] || 'math';
  return el('article', {
    class: 'exl-card',
    onclick: () => navigate(item.route),
  }, [
    el('div', { class: 'exl-card-top' }, [
      el('div', { class: 'row', style: 'gap:6px;flex-wrap:wrap' }, [
        el('span', { class: `chip ${subjClass}`, style: 'font-size:10.5px;padding:2px 8px', text: item.grade }),
        el('span', {
          class: 'chip',
          style: 'font-size:10.5px;padding:2px 8px;background:#fef2f2;border-color:#fecaca;color:#b91c1c',
          text: item.difficulty,
        }),
        el('span', {
          class: 'chip',
          style: 'font-size:10.5px;padding:2px 8px;background:#fffbeb;border-color:#fde68a;color:#b45309;font-weight:800',
          text: '🎯 2 题巩固 +60 分',
        }),
      ]),
    ]),
    el('h3', { text: item.title }),
    el('div', { class: 'subline', text: item.subtitle }),
    el('div', { class: 'sum', text: item.summary }),
    el('div', { class: 'exl-tags' }, (item.tags || []).map((t) => el('span', { class: 'exl-tag', text: t }))),
    el('div', { class: 'exl-foot' }, [
      el('span', { text: `更新于 ${item.date}` }),
      el('span', { class: 'exl-go', text: '进入精讲 →' }),
    ]),
  ]);
}

function emptySubjectCard(subj) {
  return el('section', { class: 'exl-empty' }, [
    el('div', { class: 'ico', text: subj.icon }),
    el('div', { class: 'ttl', text: `${subj.name} · 栏目已开通 · 正在收录经典母题` }),
    el('div', { class: 'dsc', text: subj.emptyHint }),
    el('div', { class: 'acts' }, [
      el('button', {
        type: 'button',
        class: 'btn sm',
        text: '💌 去许愿墙点一道想听的例题',
        onclick: () => navigate('#/wishes'),
      }),
      subj.id !== 'math'
        ? el('button', {
          type: 'button',
          class: 'btn sm ghost',
          text: '📐 先去看看数学例题精讲',
          onclick: () => navigate('#/examples/math'),
        })
        : null,
    ]),
  ]);
}

export async function renderExamples(view, params) {
  const activeId = resolveSubject(params?.subject);
  const activeSubj = EXAMPLE_SUBJECTS.find((s) => s.id === activeId) || EXAMPLE_SUBJECTS[0];
  const list = examplesOf(activeId);

  const root = el('div', { class: 'exl-wrap' });
  const st = document.createElement('style');
  st.textContent = EXAMPLES_LIST_CSS;
  root.appendChild(st);

  root.appendChild(el('div', { class: 'topbar' }, [
    el('button', {
      type: 'button',
      class: 'back',
      text: '‹',
      onclick: () => navigate('#/subjects'),
    }),
    el('div', { style: 'flex:1;min-width:0' }, [
      el('h1', { text: '例题精讲' }),
      el('div', { class: 'sub', text: '挑一道母题讲透思路 · 会一题通一类' }),
    ]),
  ]));

  root.appendChild(el('section', { class: 'exl-hero' }, [
    el('div', { class: 'exl-kicker', text: 'Worked Examples · 分步精讲' }),
    el('h2', { class: 'exl-title', text: '做对十道套路题，不如彻底吃透一道母题' }),
    el('p', {
      class: 'exl-sub',
      text: '每道精讲配备交互式直觉图解、逐层拆解步骤、高频防坑对比与通法迁移，支持手机刷读与一键打印。',
    }),
  ]));

  const pills = el('div', { class: 'exl-pills', role: 'tablist', 'aria-label': '学科筛选' });
  for (const s of EXAMPLE_SUBJECTS) {
    const count = examplesOf(s.id).length;
    const isActive = s.id === activeId;
    pills.appendChild(el('button', {
      type: 'button',
      role: 'tab',
      class: `exl-pill${isActive ? ' active' : ''}`,
      style: `--sc:${SUBJECT_COLOR[s.id] || '#f59e0b'}`,
      'aria-selected': isActive ? 'true' : 'false',
      onclick: () => navigate(`#/examples/${s.id}`),
    }, [
      el('span', { text: `${s.icon} ${s.name}` }),
      el('span', { class: 'cnt', text: String(count) }),
    ]));
  }
  root.appendChild(pills);

  root.appendChild(el('div', { class: 'exl-subj-bar' }, [
    el('div', { class: 'exl-subj-ico', text: activeSubj.icon }),
    el('div', { style: 'flex:1;min-width:0' }, [
      el('div', { class: 'row', style: 'gap:7px' }, [
        el('span', { class: `chip ${SUBJECT_CLASS[activeSubj.id]}`, style: 'font-size:11px;padding:2px 8px', text: `${activeSubj.name}精讲` }),
        el('span', { style: 'font-size:11.5px;color:#a3928a', text: `共 ${list.length} 篇` }),
      ]),
      el('div', { style: 'font-size:12px;color:#6b5b52;margin-top:4px', text: activeSubj.tagline }),
    ]),
  ]));

  if (list.length) {
    for (const item of list) {
      root.appendChild(exampleCard(item, activeSubj));
    }
  } else {
    root.appendChild(emptySubjectCard(activeSubj));
  }

  view.innerHTML = '';
  view.appendChild(root);
}

/* #/examples/:subject/:id 分发 */
export async function renderExampleDetail(view, params) {
  const subject = params?.subject || 'math';
  const id = params?.id || '';

  if (subject === 'math' && id === 'math-ab-company') {
    const { renderMathAbExample } = await import('./example-math-ab.js');
    return renderMathAbExample(view);
  }

  const backRoute = `#/examples/${resolveSubject(subject)}`;
  const root = el('div', { class: 'stack' });
  root.appendChild(el('div', { class: 'topbar' }, [
    el('button', { type: 'button', class: 'back', text: '‹', onclick: () => navigate(backRoute) }),
    el('div', { style: 'flex:1;min-width:0' }, [
      el('h1', { text: '这道例题精讲还在路上' }),
      el('div', { class: 'sub', text: '先看看已经上线的精讲内容' }),
    ]),
  ]));
  root.appendChild(el('section', { class: 'panel' }, [
    el('div', { style: 'font-size:14px;font-weight:800', text: '暂未找到对应例题' }),
    el('div', { class: 'hint', style: 'margin-top:6px', text: '链接可能已变更，或者该道题还在整理精讲稿。' }),
    el('div', { class: 'row', style: 'gap:8px;margin-top:12px;flex-wrap:wrap' }, [
      el('button', { type: 'button', class: 'btn sm', text: '返回例题精讲列表', onclick: () => navigate(backRoute) }),
      el('button', { type: 'button', class: 'btn sm ghost', text: '去许愿墙点题', onclick: () => navigate('#/wishes') }),
    ]),
  ]));

  view.innerHTML = '';
  view.appendChild(root);
}
