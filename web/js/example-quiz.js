/* 例题精讲「巩固小测」可复用组件 */

import * as api from './api.js';
import { el, toast } from './ui.js';

const QUIZ_CSS = `
.ex-quiz-card{background:#fff;border:1px solid #f0dfc4;border-radius:18px;padding:18px 18px 20px;
  box-shadow:var(--shadow);overflow-wrap:break-word}
.ex-quiz-card,.ex-quiz-card *{box-sizing:border-box}
.ex-quiz-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap;
  padding-bottom:12px;border-bottom:1px solid #f4ead8;margin-bottom:14px}
.ex-quiz-title{margin:0;font-size:17px;font-weight:900;color:#1e293b;display:flex;align-items:center;gap:7px}
.ex-quiz-sub{margin:4px 0 0;font-size:12.5px;color:#78716c;line-height:1.55}
.ex-quiz-badge{display:inline-flex;align-items:center;gap:5px;padding:5px 11px;border-radius:999px;
  font-size:12px;font-weight:800;background:#fffbeb;border:1px solid #fde68a;color:#b45309;
  font-variant-numeric:tabular-nums;max-width:100%;line-height:1.35}
.ex-quiz-badge.all-done{background:#ecfdf5;border-color:#a7f3d0;color:#047857}
.ex-quiz-list{display:flex;flex-direction:column;gap:14px}
.ex-quiz-item{padding:14px;border-radius:14px;background:#fffcf6;border:1px solid #f2e4cc;transition:border-color .15s ease,background .15s ease}
.ex-quiz-item.done{background:#f9fefb;border-color:#bbf7d0}
.ex-quiz-meta{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px}
.ex-quiz-meta-l{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.ex-quiz-no{font-size:11.5px;font-weight:900;padding:2px 8px;border-radius:999px;background:#1e293b;color:#fff}
.ex-quiz-tag{font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;background:#fff7e6;border:1px solid #f7e4c6;color:#b45309}
.ex-quiz-pts{font-size:11px;font-weight:800;padding:2px 9px;border-radius:999px;background:#fef3c7;border:1px solid #fde68a;color:#92400e;font-variant-numeric:tabular-nums}
.ex-quiz-pts.done{background:#d1fae5;border-color:#a7f3d0;color:#065f46}
.ex-quiz-stem{font-size:14px;line-height:1.75;color:#2b1f18;font-weight:600;margin-bottom:10px}
.ex-quiz-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.ex-quiz-opt{width:100%;min-height:42px;padding:9px 12px;border-radius:11px;background:#fff;border:1px solid #e7d9c4;
  font-size:13.5px;font-weight:700;color:#3b2f2a;text-align:left;line-height:1.45;cursor:pointer;
  transition:all .14s ease;word-break:break-word}
.ex-quiz-opt:hover:not(:disabled){border-color:#f59e0b;background:#fffdf7}
.ex-quiz-opt:active:not(:disabled){transform:scale(.985)}
.ex-quiz-opt:disabled{cursor:default}
.ex-quiz-opt.ok{background:#ecfdf5;border-color:#10b981;color:#065f46;font-weight:800}
.ex-quiz-opt.bad{background:#fff7ed;border-color:#f97316;color:#9a3412}
.ex-quiz-fb{margin-top:10px;padding:10px 12px;border-radius:12px;font-size:12.8px;line-height:1.68;display:none}
.ex-quiz-fb.show{display:block}
.ex-quiz-fb.ok{background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46}
.ex-quiz-fb.bad{background:#fff7ed;border:1px solid #fed7aa;color:#9a3412}
.ex-quiz-state{padding:14px;border-radius:12px;background:#faf6ef;border:1px dashed #e5d4bc;font-size:13px;color:#78716c;text-align:center}
@media (max-width:560px){
  .ex-quiz-card{padding:15px 14px 17px}
  .ex-quiz-opts{grid-template-columns:1fr}
}
@media print{
  .ex-quiz-card{display:none !important}
}
`;

function ensureStyles() {
  if (document.getElementById('ex-quiz-styles')) return;
  const st = document.createElement('style');
  st.id = 'ex-quiz-styles';
  st.textContent = QUIZ_CSS;
  document.head.appendChild(st);
}

export async function mountExampleQuiz(host, exampleId) {
  if (!host || !exampleId) return;
  ensureStyles();

  const card = el('section', { class: 'ex-quiz-card ex-noprint', 'aria-label': '巩固小测' });
  const badge = el('div', { class: 'ex-quiz-badge', text: '加载小测中…' });
  const header = el('div', { class: 'ex-quiz-head' }, [
    el('div', { style: 'min-width:0;flex:1 1 220px' }, [
      el('h3', { class: 'ex-quiz-title', text: '🎯 趁热打铁 · 巩固小测' }),
      el('p', { class: 'ex-quiz-sub', text: '检验刚学到的解题思路，答错可思考后再选，首次答对即得积分。' }),
    ]),
    badge,
  ]);
  const body = el('div', { class: 'ex-quiz-list' }, [
    el('div', { class: 'ex-quiz-state', text: '正在载入巩固题目…' }),
  ]);
  card.appendChild(header);
  card.appendChild(body);
  host.replaceChildren(card);

  let data;
  try {
    data = await api.getExampleQuiz(exampleId);
  } catch (err) {
    badge.textContent = '暂不可用';
    body.replaceChildren(el('div', { class: 'ex-quiz-state' }, [
      el('div', { text: err?.detail || '巩固小测加载失败，请检查网络后重试。' }),
      el('button', {
        type: 'button',
        class: 'btn sm ghost',
        style: 'margin-top:10px',
        text: '重新加载',
        onclick: () => mountExampleQuiz(host, exampleId),
      }),
    ]));
    return;
  }

  const ptsPerQ = Number(data.points_per_question) || 30;
  const questions = data.questions || [];
  let completedCount = Number(data.completed_count) || 0;
  let earnedPoints = Number(data.earned_points) || 0;
  const totalCount = Number(data.total_count) || questions.length;
  const totalPossible = Number(data.total_points_possible) || (totalCount * ptsPerQ);

  function syncBadge() {
    const allDone = totalCount > 0 && completedCount >= totalCount;
    badge.className = `ex-quiz-badge${allDone ? ' all-done' : ''}`;
    badge.textContent = allDone
      ? `🏆 已全部答对 · 共获 +${earnedPoints} 积分`
      : `每题答对 +${ptsPerQ} 积分 · 已完成 ${completedCount}/${totalCount}（已得 ${earnedPoints}/${totalPossible} 分）`;
  }

  syncBadge();
  body.replaceChildren();

  questions.forEach((q, qIdx) => {
    const itemBox = el('div', { class: `ex-quiz-item${q.completed ? ' done' : ''}` });
    const ptsBadge = el('span', {
      class: `ex-quiz-pts${q.completed ? ' done' : ''}`,
      text: q.completed ? `已获 +${q.awarded_points || ptsPerQ} 分 ✓` : `+${ptsPerQ} 积分`,
    });
    const fbBox = el('div', { class: 'ex-quiz-fb' });
    const optBtns = [];
    let busy = false;

    function applyCompletedState(answerIdx, explainText, awardedPts) {
      itemBox.classList.add('done');
      ptsBadge.classList.add('done');
      ptsBadge.textContent = `已获 +${awardedPts || ptsPerQ} 分 ✓`;
      optBtns.forEach((btn, i) => {
        btn.classList.remove('bad');
        btn.classList.toggle('ok', i === answerIdx);
        btn.disabled = true;
      });
      fbBox.className = 'ex-quiz-fb show ok';
      fbBox.replaceChildren(
        el('strong', { text: '🎉 回答正确！' }),
        document.createTextNode(explainText || ''),
      );
    }

    const optsGrid = el('div', { class: 'ex-quiz-opts' }, (q.options || []).map((optText, idx) => {
      const btn = el('button', {
        type: 'button',
        class: 'ex-quiz-opt',
        text: optText,
        onclick: async () => {
          if (busy || q.completed) return;
          busy = true;
          optBtns.forEach((b) => { b.disabled = true; });
          try {
            const res = await api.answerExampleQuiz(exampleId, q.id, idx);
            if (res.correct) {
              const newlyAwarded = Number(res.points_awarded) || 0;
              q.completed = true;
              q.answer = res.answer;
              q.explain = res.explain;
              q.awarded_points = newlyAwarded || q.awarded_points || ptsPerQ;
              completedCount = Number.isFinite(res.completed_count)
                ? res.completed_count
                : questions.filter((x) => x.completed).length;
              earnedPoints = questions.reduce(
                (sum, x) => sum + (x.completed ? (Number(x.awarded_points) || ptsPerQ) : 0),
                0,
              );
              syncBadge();
              applyCompletedState(res.answer, res.explain, q.awarded_points);

              if (newlyAwarded > 0) {
                toast(`🎉 答对啦！+${newlyAwarded} 积分已到账`);
              }
              const me = api.getMeCache();
              if (me && Number.isFinite(res.total_points)) {
                api.setMeCache({ ...me, points: res.total_points });
              }
            } else {
              optBtns.forEach((b, i) => {
                b.disabled = false;
                b.classList.toggle('bad', i === idx);
              });
              fbBox.className = 'ex-quiz-fb show bad';
              fbBox.replaceChildren(
                el('strong', { text: '💡 差一点！再想一想再选（答对仍可领 +30 积分）：' }),
                document.createTextNode(res.explain || ''),
              );
            }
          } catch (err) {
            optBtns.forEach((b) => { b.disabled = q.completed; });
            toast(err?.detail || '提交失败，请重试');
          } finally {
            busy = false;
          }
        },
      });
      optBtns.push(btn);
      return btn;
    }));

    if (q.completed) {
      applyCompletedState(q.answer, q.explain, q.awarded_points || ptsPerQ);
    }

    itemBox.appendChild(el('div', { class: 'ex-quiz-meta' }, [
      el('div', { class: 'ex-quiz-meta-l' }, [
        el('span', { class: 'ex-quiz-no', text: `第 ${qIdx + 1} 题` }),
        q.tag ? el('span', { class: 'ex-quiz-tag', text: q.tag }) : null,
      ]),
      ptsBadge,
    ]));
    itemBox.appendChild(el('div', { class: 'ex-quiz-stem', text: q.stem }));
    itemBox.appendChild(optsGrid);
    itemBox.appendChild(fbBox);
    body.appendChild(itemBox);
  });
}
