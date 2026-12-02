/* 数学例题精讲（第 1 题）：甲、乙两公司盈利差最大值 · 离散数列求最值 */

import { el } from '../ui.js';
import { navigate } from '../router.js';
import { mountExampleQuiz } from '../example-quiz.js';

const EXAMPLE_CSS = `
.ex-ab{display:flex;flex-direction:column;gap:13px}
.ex-ab-crumb{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:11.5px;font-weight:700;color:#a3928a;padding:0 3px}
.ex-ab-crumb a:hover{color:#b45309}
.ex-ab-crumb b{color:#b45309;font-weight:900}
.ex-ab-card{background:#fff;border:1px solid var(--line);border-radius:18px;padding:18px 18px 20px;box-shadow:var(--shadow);overflow-wrap:break-word}
.ex-ab-head{padding-bottom:12px;border-bottom:1px solid #f1e6d6;margin-bottom:14px}
.ex-ab-kicker{font-size:11px;font-weight:800;color:#b45309;letter-spacing:.06em;margin-bottom:5px}
.ex-ab-title{margin:0;font-size:21px;font-weight:900;line-height:1.3;color:#1f2937}
.ex-ab-sub{margin:6px 0 0;font-size:13px;color:#6b5b52;line-height:1.6}
.ex-ab-stem{background:#fffcf6;border:1px solid #f3e4cc;border-radius:14px;padding:14px 15px;font-size:14.5px;line-height:1.85;color:#2b1f18}
.ex-ab-stem .ref{margin-top:8px;font-size:12.5px;color:#78716c}
.ex-ab-math{font-family:"Cambria Math","Times New Roman",Georgia,serif;font-style:italic}
.ex-ab-frac{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 3px;line-height:1.1;font-size:.9em}
.ex-ab-frac .num{padding:0 4px 2px;border-bottom:1.5px solid currentColor}
.ex-ab-frac .den{padding:2px 4px 0}
.ex-ab-quiz{margin-top:14px}
.ex-ab-quiz-q{font-size:13px;font-weight:800;color:#3b2f2a;margin-bottom:8px}
.ex-ab-opts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.ex-ab-opt{min-height:40px;padding:6px 8px;border-radius:11px;background:#fff;border:1px solid #e7d9c4;
  font-size:13.5px;font-weight:800;color:#3b2f2a;transition:all .14s ease}
.ex-ab-opt:active{transform:scale(.97)}
.ex-ab-opt.ok{background:#ecfdf5;border-color:#10b981;color:#065f46}
.ex-ab-opt.bad{background:#fef2f2;border-color:#ef4444;color:#991b1b}
.ex-ab-fb{margin-top:10px;padding:10px 12px;border-radius:12px;font-size:12.8px;line-height:1.65;display:none}
.ex-ab-fb.show{display:block}
.ex-ab-fb.ok{background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46}
.ex-ab-fb.bad{background:#fff7ed;border:1px solid #fed7aa;color:#9a3412}
.ex-ab-photo{margin-top:12px;border:1px dashed #e6d5bc;border-radius:12px;padding:9px 12px;background:#fffaf2}
.ex-ab-photo summary{cursor:pointer;font-size:12.5px;font-weight:800;color:#8a6d3b;list-style:none}
.ex-ab-photo summary::-webkit-details-marker{display:none}
.ex-ab-photo img{width:100%;height:auto;border-radius:10px;margin-top:10px;border:1px solid #eee0ca}

.ex-ab-sec-t{margin:0 0 6px;font-size:17px;font-weight:900;color:#1e293b;display:flex;align-items:center;gap:7px}
.ex-ab-sec-d{margin:0 0 12px;font-size:12.8px;color:#64748b;line-height:1.65}
.ex-ab-svgbox{border:1px solid #efe4d3;border-radius:14px;background:#fcfaf5;padding:10px 8px;overflow:hidden}
.ex-ab-svgbox svg{display:block;width:100%;height:auto}
.ex-ab-ctrl{display:flex;flex-direction:column;gap:10px;margin-top:12px;padding:12px;border-radius:13px;background:#faf6ef;border:1px solid #f0e4d4}
.ex-ab-slider-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.ex-ab-slider-row label{font-size:12.5px;font-weight:800;color:#3b2f2a;white-space:nowrap}
.ex-ab-slider-row input[type="range"]{flex:1;min-width:140px;cursor:pointer;accent-color:#2563eb}
.ex-ab-months{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px}
.ex-ab-mbtn{min-height:30px;border-radius:8px;background:#fff;border:1px solid #eadcc7;font-size:11.5px;font-weight:800;color:#6b5b52;font-variant-numeric:tabular-nums}
.ex-ab-mbtn.active{background:#1e293b;border-color:#1e293b;color:#fcd34d}
.ex-ab-mbtn.peak{border-color:#f59e0b;box-shadow:inset 0 0 0 1px rgba(245,158,11,.35)}
.ex-ab-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px}
.ex-ab-stat{padding:10px 11px;border-radius:12px;background:#fff;border:1px solid #efe4d3}
.ex-ab-stat .k{font-size:11px;font-weight:700;color:#8a7a70}
.ex-ab-stat .v{font-size:16px;font-weight:900;margin-top:2px;font-variant-numeric:tabular-nums}
.ex-ab-stat .h{font-size:11px;margin-top:2px;font-weight:700}
.ex-ab-stat .h.pos{color:#059669}
.ex-ab-stat .h.neg{color:#dc2626}

.ex-ab-core{padding:15px 16px;border-radius:16px;background:linear-gradient(135deg,#fffbeb 0%,#eff6ff 100%);border:1px solid #fde68a}
.ex-ab-core-t{font-size:13px;font-weight:900;color:#92400e;margin-bottom:5px}
.ex-ab-core-b{font-size:13.8px;line-height:1.75;color:#1e293b}

.ex-ab-step-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:12px}
.ex-ab-step-dots{display:flex;gap:6px;flex-wrap:wrap}
.ex-ab-sdot{min-width:30px;height:30px;padding:0 9px;border-radius:999px;background:#faf4ea;border:1px solid #eadcc7;
  font-size:12px;font-weight:800;color:#7c6a5e}
.ex-ab-sdot.done{background:#ecfdf5;border-color:#a7f3d0;color:#047857}
.ex-ab-sdot.cur{background:#1e293b;border-color:#1e293b;color:#fff}
.ex-ab-steps{display:flex;flex-direction:column;gap:10px}
.ex-ab-step{padding:13px 14px;border-radius:14px;background:#fcfaf5;border:1px solid #efe4d3;transition:border-color .15s ease,background .15s ease}
.ex-ab-step.cur{background:#fff;border-color:#f59e0b;box-shadow:0 6px 18px -14px rgba(180,83,9,.5)}
.ex-ab-step.hidden-step{display:none}
.ex-ab-step-h{display:flex;align-items:center;gap:8px;margin-bottom:7px}
.ex-ab-step-no{font-size:11px;font-weight:900;padding:2px 8px;border-radius:999px;background:#fff7e6;border:1px solid #f7e4c6;color:#b45309}
.ex-ab-step.cur .ex-ab-step-no{background:#f59e0b;border-color:#f59e0b;color:#fff}
.ex-ab-step-tt{font-size:14.5px;font-weight:900;color:#1f2937}
.ex-ab-step-bd{font-size:13.5px;line-height:1.8;color:#3f3a36}
.ex-ab-step-bd .eq{margin:7px 0;padding:8px 11px;border-radius:10px;background:#fff;border:1px solid #f0e4d4;
  font-size:13.5px;overflow-x:auto}
.ex-ab-step-acts{display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap;margin-top:12px}

.ex-ab-fig .fig-wide{display:block}
.ex-ab-fig .fig-narrow{display:none}
.ex-ab-cap{margin-top:8px;font-size:12px;color:#78716c;text-align:center;line-height:1.5}

.ex-ab-tactic{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:10px}
.ex-ab-tbox{padding:12px 13px;border-radius:13px;border:1px solid #efe4d3;background:#fcfaf5}
.ex-ab-tbox h4{margin:0 0 5px;font-size:13.5px;font-weight:900;color:#1e293b}
.ex-ab-tbox p{margin:0;font-size:12.5px;line-height:1.68;color:#475569}

.ex-ab-progress{position:fixed;top:0;left:0;right:0;height:3px;z-index:60;pointer-events:none}
.ex-ab-progress i{display:block;height:100%;width:0;border-radius:0 3px 3px 0;
  background:linear-gradient(90deg,#f59e0b,#2563eb);transition:width .08s linear}

@media (max-width:560px){
  .ex-ab-card{padding:15px 14px 17px}
  .ex-ab-title{font-size:19px}
  .ex-ab-opts{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ex-ab-tactic{grid-template-columns:1fr}
  .ex-ab-fig .fig-wide{display:none}
  .ex-ab-fig .fig-narrow{display:block}
}
@media print{
  @page{size:A4;margin:13mm 13mm}
  body{background:#fff !important}
  .tabbar,.ex-noprint,.topbar,.ex-ab-crumb,.ex-ab-progress{display:none !important}
  .view{max-width:none !important;padding:0 !important;margin:0 !important}
  .ex-ab-card,.ex-ab-core{box-shadow:none !important;break-inside:avoid;page-break-inside:avoid}
  .ex-ab-step.hidden-step{display:block !important}
  .ex-ab-fig .fig-wide{display:block !important}
  .ex-ab-fig .fig-narrow{display:none !important}
}
`;

/* 精确计算 1~12 月数据 */
function buildMonthData() {
  const rows = [];
  for (let n = 1; n <= 12; n++) {
    const a1 = 1200 + 200 * (n - 1);
    const a2 = 1100 * Math.pow(1.1, n - 1);
    const diff = a1 - a2;
    const delta = 200 - 110 * Math.pow(1.1, n - 1);
    rows.push({ n, a1, a2, diff, delta });
  }
  return rows;
}

const MONTH_DATA = buildMonthData();

const STEPS = [
  {
    no: '第 1 步',
    title: '写出两个数列的通项公式',
    html: `
      <div>审题先辨型：甲公司每月比前一个月<strong>多 200 万元</strong>（公差 <em>d</em> = 200 的等差数列）；乙公司每月比前一个月<strong>增加 10%</strong>（公比 <em>q</em> = 1.1 的等比数列）。</div>
      <div class="eq">
        <div>甲公司：<em>a</em><sub>1</sub>(<em>n</em>) = 1200 + 200(<em>n</em> − 1) = <strong>200<em>n</em> + 1000</strong></div>
        <div>乙公司：<em>a</em><sub>2</sub>(<em>n</em>) = <strong>1100 × 1.1<sup><em>n</em>−1</sup></strong></div>
      </div>
    `,
  },
  {
    no: '第 2 步',
    title: '构造目标数列并巧妙作差',
    html: `
      <div>令盈利差数列为 <em>D</em>(<em>n</em>) = <em>a</em><sub>1</sub>(<em>n</em>) − <em>a</em><sub>2</sub>(<em>n</em>)。直接求 <em>D</em>(<em>n</em>) 的最值不好配方，我们用<strong>相邻项作差</strong>看每跨过 1 个月差距是变大还是变小：</div>
      <div class="eq">
        <div>Δ<em>D</em>(<em>n</em>) = <em>D</em>(<em>n</em> + 1) − <em>D</em>(<em>n</em>) = [<em>a</em><sub>1</sub>(<em>n</em> + 1) − <em>a</em><sub>1</sub>(<em>n</em>)] − [<em>a</em><sub>2</sub>(<em>n</em> + 1) − <em>a</em><sub>2</sub>(<em>n</em>)]</div>
        <div>= 200 − 1100 × 1.1<sup><em>n</em>−1</sup> × (1.1 − 1) = <strong>200 − 110 × 1.1<sup><em>n</em>−1</sup></strong></div>
      </div>
      <div>物理/经济直觉一目了然：甲每月固定多赚 <strong>200 万</strong>，乙每月多赚 <strong>110 × 1.1<sup><em>n</em>−1</sup> 万</strong>；只要甲的月增量高于乙，差距就在拉大！</div>
    `,
  },
  {
    no: '第 3 步',
    title: '令增量 ΔD(n) > 0，找临界点',
    html: `
      <div>当 Δ<em>D</em>(<em>n</em>) &gt; 0 时，意味着 <em>D</em>(<em>n</em> + 1) &gt; <em>D</em>(<em>n</em>)（差距还在继续扩大）：</div>
      <div class="eq">
        200 − 110 × 1.1<sup><em>n</em>−1</sup> &gt; 0 &nbsp;⟺&nbsp; 1.1<sup><em>n</em>−1</sup> &lt;
        <span class="ex-ab-frac"><span class="num">200</span><span class="den">110</span></span>
        = <span class="ex-ab-frac"><span class="num">20</span><span class="den">11</span></span>
      </div>
    `,
  },
  {
    no: '第 4 步',
    title: '两边取常用对数估算',
    html: `
      <div>因为题干给了 lg 1.1 ≈ 0.0414 和 lg 2 ≈ 0.3010，不等式两边同时取常用对数（lg 单调递增，不变号）：</div>
      <div class="eq">
        <div>(<em>n</em> − 1) lg 1.1 &lt; lg 20 − lg 11 = (lg 2 + 1) − (lg 1.1 + 1) = lg 2 − lg 1.1</div>
        <div>(<em>n</em> − 1) × 0.0414 &lt; 0.3010 − 0.0414 = <strong>0.2596</strong></div>
        <div><em>n</em> − 1 &lt; <span class="ex-ab-frac"><span class="num">0.2596</span><span class="den">0.0414</span></span> ≈ 6.27 &nbsp;⟹&nbsp; <strong><em>n</em> &lt; 7.27</strong></div>
      </div>
      <div>这里顺手把 lg 11 = lg(1.1 × 10) = lg 1.1 + 1 化掉“1”，刚好消去 +1 和 −1，计算又快又稳！</div>
    `,
  },
  {
    no: '第 5 步',
    title: '正整数落点判断，得出结论 n = 8',
    html: `
      <div><strong>最关键的一步（90% 的错题都在这里翻车）：</strong>刚才解的是 <em>D</em>(<em>n</em> + 1) − <em>D</em>(<em>n</em>) &gt; 0！</div>
      <div class="eq">
        <div>• 当 <em>n</em> = 1, 2, …, <strong>7</strong> 时，<em>n</em> &lt; 7.27 成立 ⟹ Δ<em>D</em>(<em>n</em>) &gt; 0 ⟹ <em>D</em>(1) &lt; <em>D</em>(2) &lt; … &lt; <em>D</em>(7) &lt; <strong><em>D</em>(8)</strong></div>
        <div>• 当 <em>n</em> ≥ <strong>8</strong> 时，<em>n</em> &lt; 7.27 不再成立 ⟹ Δ<em>D</em>(<em>n</em>) &lt; 0 ⟹ <strong><em>D</em>(8)</strong> &gt; <em>D</em>(9) &gt; … &gt; <em>D</em>(12)</div>
      </div>
      <div>所以 <em>n</em> = 7 只是“最后一次上涨”的起点，它把冠军接力棒递给了 <strong><em>D</em>(8)</strong>！最大值为 <em>D</em>(8) ≈ 456.41 万元，正确选项为 <strong>B. 8</strong>。</div>
    `,
  },
];

/* 生成交互坐标系 SVG */
function renderChartSvg(selectedN) {
  const padL = 62;
  const padR = 26;
  const padT = 36;
  const padB = 40;
  const W = 700;
  const H = 300;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const minY = 1000;
  const maxY = 3600;

  const xOf = (n) => padL + ((n - 1) / 11) * plotW;
  const yOf = (val) => padT + (1 - (val - minY) / (maxY - minY)) * plotH;

  const ptsA1 = MONTH_DATA.map((d) => `${xOf(d.n).toFixed(1)},${yOf(d.a1).toFixed(1)}`).join(' ');
  const ptsA2 = MONTH_DATA.map((d) => `${xOf(d.n).toFixed(1)},${yOf(d.a2).toFixed(1)}`).join(' ');

  const yTicks = [1000, 1500, 2000, 2500, 3000, 3500];
  const gridLines = yTicks.map((v) => {
    const y = yOf(v).toFixed(1);
    return `
      <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#efe4d3" stroke-width="1" stroke-dasharray="${v === 1000 ? '' : '4 4'}"/>
      <text x="${padL - 8}" y="${Number(y) + 4}" text-anchor="end" font-size="11" fill="#8a7a70" font-weight="700">${v}</text>
    `;
  }).join('');

  const xTicks = MONTH_DATA.map((d) => {
    const x = xOf(d.n).toFixed(1);
    const isSel = d.n === selectedN;
    const isPeak = d.n === 8;
    return `
      <text x="${x}" y="${H - 14}" text-anchor="middle" font-size="${isSel ? '12.5' : '11'}" font-weight="${isSel || isPeak ? '900' : '700'}" fill="${isSel ? '#1e293b' : isPeak ? '#b45309' : '#8a7a70'}">${d.n}月</text>
    `;
  }).join('');

  const cur = MONTH_DATA[selectedN - 1];
  const cx = xOf(cur.n);
  const cy1 = yOf(cur.a1);
  const cy2 = yOf(cur.a2);
  const peakX = xOf(8);
  const peakY1 = yOf(MONTH_DATA[7].a1);
  const peakY2 = yOf(MONTH_DATA[7].a2);

  /* 选中月份 D(n) 标签位置：避开曲线与边框 */
  const labelX = Math.max(122, Math.min(596, cx));
  const labelY = cur.n <= 5 ? Math.max(54, cy1 - 18) : Math.min(H - padB - 14, cy2 + 22);

  const dotsA1 = MONTH_DATA.map((d) => {
    const active = d.n === selectedN;
    return `<circle cx="${xOf(d.n).toFixed(1)}" cy="${yOf(d.a1).toFixed(1)}" r="${active ? 5.5 : 3}" fill="${active ? '#1d4ed8' : '#3b82f6'}" stroke="#fff" stroke-width="${active ? 2 : 1}"/>`;
  }).join('');

  const dotsA2 = MONTH_DATA.map((d) => {
    const active = d.n === selectedN;
    return `<circle cx="${xOf(d.n).toFixed(1)}" cy="${yOf(d.a2).toFixed(1)}" r="${active ? 5.5 : 3}" fill="${active ? '#c2410c' : '#f97316'}" stroke="#fff" stroke-width="${active ? 2 : 1}"/>`;
  }).join('');

  return `
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="甲乙两公司1至12月盈利对比与差值动态曲线">
      <rect x="0" y="0" width="${W}" height="${H}" rx="12" fill="#fcfaf5"/>

      <!-- 图例与单位 -->
      <text x="12" y="20" font-size="11" font-weight="700" fill="#8a7a70">万元</text>
      <circle cx="82" cy="16" r="4.5" fill="#2563eb"/>
      <text x="92" y="20" font-size="11.5" font-weight="800" fill="#1e3a8a">甲 a₁(n) 等差</text>
      <circle cx="196" cy="16" r="4.5" fill="#ea580c"/>
      <text x="206" y="20" font-size="11.5" font-weight="800" fill="#9a3412">乙 a₂(n) 等比</text>
      <line x1="308" y1="16" x2="326" y2="16" stroke="#059669" stroke-width="3.5" stroke-linecap="round"/>
      <text x="332" y="20" font-size="11.5" font-weight="800" fill="#065f46">差值 D(n)</text>

      ${gridLines}
      <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="#d9c8b4" stroke-width="1.2"/>
      ${xTicks}

      <!-- 峰值 n=8 永久提示 -->
      <line x1="${peakX.toFixed(1)}" y1="68" x2="${peakX.toFixed(1)}" y2="${peakY1.toFixed(1)}" stroke="#f59e0b" stroke-width="1.2" stroke-dasharray="3 3"/>
      <line x1="${peakX.toFixed(1)}" y1="${peakY1.toFixed(1)}" x2="${peakX.toFixed(1)}" y2="${peakY2.toFixed(1)}" stroke="#fbbf24" stroke-width="6" stroke-opacity="0.32" stroke-linecap="round"/>
      <rect x="${(peakX - 72).toFixed(1)}" y="41" width="144" height="24" rx="12" fill="#fffbeb" stroke="#f59e0b" stroke-width="1.2"/>
      <text x="${peakX.toFixed(1)}" y="57" text-anchor="middle" font-size="11.5" font-weight="900" fill="#92400e">n=8 最大值 456.41万</text>

      <!-- 两条主曲线 -->
      <polyline fill="none" stroke="#2563eb" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" points="${ptsA1}"/>
      <polyline fill="none" stroke="#ea580c" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" points="${ptsA2}"/>

      <!-- 当前选中月份高亮竖线与差距线段 -->
      <line x1="${cx.toFixed(1)}" y1="${padT}" x2="${cx.toFixed(1)}" y2="${H - padB}" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 3"/>
      <line x1="${cx.toFixed(1)}" y1="${cy1.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${cy2.toFixed(1)}" stroke="#059669" stroke-width="4.5" stroke-linecap="round"/>

      ${dotsA1}
      ${dotsA2}

      <!-- 选中月份 D(n) 读数标签 -->
      <rect x="${(labelX - 58).toFixed(1)}" y="${(labelY - 12).toFixed(1)}" width="116" height="22" rx="11" fill="#065f46"/>
      <text x="${labelX.toFixed(1)}" y="${(labelY + 3).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">D(${cur.n}) = ${cur.diff.toFixed(2)}万</text>
    </svg>
  `;
}

/* 防坑图解 SVG（宽/窄双版） */
const TRAP_SVG_HTML = `
<div class="ex-ab-fig">
  <div class="fig-wide">
    <svg viewBox="0 0 700 175" role="img" aria-label="为什么算出n小于7.27却选8不选7的步进图解">
      <rect x="0" y="0" width="700" height="175" rx="12" fill="#fcfaf5"/>
      <text x="18" y="26" font-size="13" font-weight="900" fill="#92400e">看清箭头意义：ΔD(n) = D(n+1) − D(n) 决定的是“下一步往哪走”</text>

      <!-- D(6) -->
      <rect x="18" y="56" width="96" height="62" rx="12" fill="#fff" stroke="#cbd5e1" stroke-width="1.5"/>
      <text x="66" y="81" text-anchor="middle" font-size="13" font-weight="900" fill="#334155">D(6)</text>
      <text x="66" y="102" text-anchor="middle" font-size="12" font-weight="700" fill="#64748b">428.44</text>

      <!-- 6 -> 7 -->
      <path d="M118 87 L154 87" stroke="#10b981" stroke-width="2.5" stroke-linecap="round"/>
      <polygon points="153,82 162,87 153,92" fill="#10b981"/>
      <text x="139" y="75" text-anchor="middle" font-size="11.5" font-weight="900" fill="#059669">+22.84</text>

      <!-- D(7) -->
      <rect x="164" y="56" width="96" height="62" rx="12" fill="#fff" stroke="#cbd5e1" stroke-width="1.5"/>
      <text x="212" y="81" text-anchor="middle" font-size="13" font-weight="900" fill="#334155">D(7)</text>
      <text x="212" y="102" text-anchor="middle" font-size="12" font-weight="700" fill="#64748b">451.28</text>

      <!-- 7 -> 8 -->
      <path d="M264 87 L300 87" stroke="#10b981" stroke-width="2.5" stroke-linecap="round"/>
      <polygon points="299,82 308,87 299,92" fill="#10b981"/>
      <text x="285" y="74" text-anchor="middle" font-size="11.5" font-weight="900" fill="#059669">+5.13</text>
      <text x="285" y="107" text-anchor="middle" font-size="10.5" font-weight="800" fill="#059669">ΔD(7)&gt;0</text>

      <!-- D(8) 峰值 -->
      <rect x="310" y="48" width="96" height="78" rx="14" fill="#fffbeb" stroke="#f59e0b" stroke-width="2.5"/>
      <text x="358" y="74" text-anchor="middle" font-size="14" font-weight="900" fill="#92400e">D(8) 峰值</text>
      <text x="358" y="96" text-anchor="middle" font-size="13.5" font-weight="900" fill="#b45309">456.41</text>
      <text x="358" y="114" text-anchor="middle" font-size="10.5" font-weight="800" fill="#b45309">最大差值</text>

      <!-- 8 -> 9 -->
      <path d="M410 87 L446 87" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round"/>
      <polygon points="445,82 454,87 445,92" fill="#ef4444"/>
      <text x="431" y="74" text-anchor="middle" font-size="11.5" font-weight="900" fill="#dc2626">-14.36</text>
      <text x="431" y="107" text-anchor="middle" font-size="10.5" font-weight="800" fill="#dc2626">ΔD(8)&lt;0</text>

      <!-- D(9) -->
      <rect x="456" y="56" width="96" height="62" rx="12" fill="#fff" stroke="#cbd5e1" stroke-width="1.5"/>
      <text x="504" y="81" text-anchor="middle" font-size="13" font-weight="900" fill="#334155">D(9)</text>
      <text x="504" y="102" text-anchor="middle" font-size="12" font-weight="700" fill="#64748b">442.05</text>

      <!-- 9 -> 10 -->
      <path d="M556 87 L580 87" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round"/>
      <polygon points="579,82 588,87 579,92" fill="#ef4444"/>
      <text x="571" y="74" text-anchor="middle" font-size="11" font-weight="900" fill="#dc2626">-35.79</text>

      <!-- D(10) -->
      <rect x="590" y="56" width="92" height="62" rx="12" fill="#fff" stroke="#cbd5e1" stroke-width="1.5"/>
      <text x="636" y="81" text-anchor="middle" font-size="13" font-weight="900" fill="#334155">D(10)</text>
      <text x="636" y="102" text-anchor="middle" font-size="12" font-weight="700" fill="#64748b">406.26</text>

      <text x="350" y="154" text-anchor="middle" font-size="12" font-weight="800" fill="#334155">结论：n=7 时 ΔD(7)=+5.13&gt;0 推高到 D(8)；n=8 时 ΔD(8)=-14.36&lt;0 开始回落 ⟹ 选 8</text>
    </svg>
  </div>
  <div class="fig-narrow">
    <svg viewBox="0 0 340 280" role="img" aria-label="为什么算出n小于7.27却选8不选7的步进图解（竖排）">
      <rect x="0" y="0" width="340" height="280" rx="12" fill="#fcfaf5"/>
      <text x="170" y="20" text-anchor="middle" font-size="11.5" font-weight="900" fill="#92400e">ΔD(n) 决定下一项涨还是跌</text>

      <!-- D(6) -->
      <rect x="16" y="32" width="164" height="34" rx="10" fill="#fff" stroke="#cbd5e1" stroke-width="1.3"/>
      <text x="98" y="53" text-anchor="middle" font-size="12.5" font-weight="800" fill="#334155">D(6) = 428.44</text>
      <path d="M98 67 L98 78" stroke="#10b981" stroke-width="2.2"/>
      <polygon points="93,77 103,77 98,84" fill="#10b981"/>
      <text x="192" y="79" font-size="11" font-weight="800" fill="#059669">+22.84（继续扩大）</text>

      <!-- D(7) -->
      <rect x="16" y="85" width="164" height="34" rx="10" fill="#fff" stroke="#cbd5e1" stroke-width="1.3"/>
      <text x="98" y="106" text-anchor="middle" font-size="12.5" font-weight="800" fill="#334155">D(7) = 451.28</text>
      <path d="M98 120 L98 131" stroke="#10b981" stroke-width="2.2"/>
      <polygon points="93,130 103,130 98,137" fill="#10b981"/>
      <text x="192" y="132" font-size="11" font-weight="900" fill="#059669">+5.13 · ΔD(7)&gt;0</text>

      <!-- D(8) -->
      <rect x="16" y="138" width="164" height="38" rx="11" fill="#fffbeb" stroke="#f59e0b" stroke-width="2.2"/>
      <text x="98" y="161" text-anchor="middle" font-size="13" font-weight="900" fill="#92400e">D(8) = 456.41 ★峰值</text>
      <path d="M98 177 L98 188" stroke="#ef4444" stroke-width="2.2"/>
      <polygon points="93,187 103,187 98,194" fill="#ef4444"/>
      <text x="192" y="189" font-size="11" font-weight="900" fill="#dc2626">-14.36 · ΔD(8)&lt;0</text>

      <!-- D(9) -->
      <rect x="16" y="195" width="164" height="34" rx="10" fill="#fff" stroke="#cbd5e1" stroke-width="1.3"/>
      <text x="98" y="216" text-anchor="middle" font-size="12.5" font-weight="800" fill="#334155">D(9) = 442.05</text>
      <path d="M98 230 L98 238" stroke="#ef4444" stroke-width="2.2"/>
      <polygon points="93,237 103,237 98,243" fill="#ef4444"/>
      <text x="192" y="239" font-size="11" font-weight="800" fill="#dc2626">-35.79（继续回落）</text>

      <!-- D(10) -->
      <rect x="16" y="244" width="164" height="30" rx="10" fill="#fff" stroke="#cbd5e1" stroke-width="1.3"/>
      <text x="98" y="263" text-anchor="middle" font-size="12" font-weight="800" fill="#334155">D(10) = 406.26</text>
    </svg>
  </div>
</div>
`;

export async function renderMathAbExample(view) {
  let selectedN = 8;
  let playTimer = null;
  let stepIdx = 0; // 当前展开到的步骤索引（0~4）
  let showAllSteps = false;

  const root = el('div', { class: 'ex-ab' });
  const st = document.createElement('style');
  st.textContent = EXAMPLE_CSS;
  root.appendChild(st);

  /* 1. 顶部栏 */
  root.appendChild(el('div', { class: 'topbar ex-noprint' }, [
    el('button', {
      type: 'button',
      class: 'back',
      text: '‹',
      onclick: () => navigate('#/examples/math'),
    }),
    el('div', { style: 'flex:1;min-width:0' }, [
      el('h1', { text: '例题精讲 · 离散数列最值' }),
      el('div', { class: 'sub', text: '高一 / 高二 · 等差 vs 等比 + 作差法找峰值' }),
    ]),
    el('button', {
      type: 'button',
      class: 'btn sm',
      text: '🖨️ 打印',
      onclick: () => window.print(),
    }),
  ]));

  /* 面包屑 */
  root.appendChild(el('div', { class: 'ex-ab-crumb ex-noprint' }, [
    el('a', { href: '#/subjects', text: '路线' }),
    el('span', { text: '›' }),
    el('a', { href: '#/examples/math', text: '数学' }),
    el('span', { text: '›' }),
    el('a', { href: '#/examples/math', text: '例题精讲' }),
    el('span', { text: '›' }),
    el('b', { text: '第 1 题' }),
  ]));

  /* 2. 原题卡 + 先试一试 */
  const fbBox = el('div', { class: 'ex-ab-fb' });
  const optBtns = [];
  const options = [
    { key: 'A', label: 'A. 7' },
    { key: 'B', label: 'B. 8' },
    { key: 'C', label: 'C. 9' },
    { key: 'D', label: 'D. 10' },
  ];

  const handlePick = (key) => {
    for (const b of optBtns) {
      b.classList.remove('ok', 'bad');
      if (b.dataset.opt === key) b.classList.add(key === 'B' ? 'ok' : 'bad');
      else if (b.dataset.opt === 'B' && key !== 'B') b.classList.add('ok');
    }
    fbBox.className = `ex-ab-fb show ${key === 'B' ? 'ok' : 'bad'}`;
    if (key === 'B') {
      fbBox.innerHTML = '<strong>🎉 答对啦！选 B（第 8 个月）！</strong> 你成功避开了“算出 n &lt; 7.27 就直接选 7”的高频坑。往下看动态曲线，亲眼确认一下为什么第 8 个月刚好站上最高峰。';
    } else if (key === 'A') {
      fbBox.innerHTML = '<strong>⚠️ 掉进本题最大陷阱啦！</strong> <em>n</em> &lt; 7.27 推出的是 <strong><em>D</em>(8) &gt; <em>D</em>(7)</strong>——也就是说第 7 个月之后差距还在扩大！快看看下面第 5 步和防坑图解。';
    } else {
      fbBox.innerHTML = '<strong>💡 再往前看一眼月增量反超点！</strong> 第 8 个月时乙公司单月增量已达到 214.36 万（超过甲固定的 200 万），从第 9 个月起差距已经在缩小了。点开下方动画滑块验证一下吧。';
    }
  };

  const quizRow = el('div', { class: 'ex-ab-opts' }, options.map((o) => {
    const btn = el('button', {
      type: 'button',
      class: 'ex-ab-opt',
      text: o.label,
      'data-opt': o.key,
      onclick: () => handlePick(o.key),
    });
    optBtns.push(btn);
    return btn;
  }));

  const problemCard = el('section', { class: 'ex-ab-card' }, [
    el('div', { class: 'ex-ab-head' }, [
      el('div', { class: 'ex-ab-kicker', text: '高一 / 高二 · 数列与对数 · 中档易错母题' }),
      el('h2', { class: 'ex-ab-title', text: '甲、乙两公司盈利差最大：离散数列求最值' }),
      el('p', { class: 'ex-ab-sub', text: '等差 vs 等比 · 作差法找峰值 + 对数估算避坑' }),
    ]),
    el('div', {
      class: 'ex-ab-stem',
      html: `
        <div>2023 年，甲、乙两公司的盈利规律如下：从 2 月份开始，甲公司每个月盈利比前一个月多 200 万元；乙公司每个月盈利比前一个月增加 10%。记甲、乙两公司在 2023 年第 <em class="ex-ab-math">n</em> 个月的盈利分别为 <em class="ex-ab-math">a</em><sub>1</sub>(<em class="ex-ab-math">n</em>)，<em class="ex-ab-math">a</em><sub>2</sub>(<em class="ex-ab-math">n</em>)（单位：万元）。已知 <em class="ex-ab-math">a</em><sub>1</sub>(1) = 1200，<em class="ex-ab-math">a</em><sub>2</sub>(1) = 1100，则 <em class="ex-ab-math">a</em><sub>1</sub>(<em class="ex-ab-math">n</em>) − <em class="ex-ab-math">a</em><sub>2</sub>(<em class="ex-ab-math">n</em>) 最大时 <em class="ex-ab-math">n</em> 的值为（　　）</div>
        <div class="ref">（参考数据：lg 1.1 ≈ 0.0414，lg 2 ≈ 0.3010）</div>
      `,
    }),
    el('div', { class: 'ex-ab-quiz ex-noprint' }, [
      el('div', { class: 'ex-ab-quiz-q', text: '先试一试：你选哪一个？（点击选项查看即时解析）' }),
      quizRow,
      fbBox,
    ]),
    el('details', { class: 'ex-ab-photo ex-noprint' }, [
      el('summary', { text: '📷 查看原题拍照（点击展开 / 收起）' }),
      el('img', {
        src: '/assets/examples/math-ab-company.jpg',
        alt: '甲乙两公司原题',
        loading: 'lazy',
      }),
    ]),
  ]);
  root.appendChild(problemCard);

  /* 3. 直觉先看图：交互式 SVG 动态图解 */
  const chartBox = el('div', { class: 'ex-ab-svgbox' });
  const rangeInput = el('input', {
    type: 'range',
    min: '1',
    max: '12',
    step: '1',
    value: String(selectedN),
    'aria-label': '选择月份 n',
  });
  const monthLabel = el('span', {
    style: 'font-size:13px;font-weight:900;color:#1d4ed8;min-width:60px;text-align:right;font-variant-numeric:tabular-nums',
  });
  const playBtn = el('button', {
    type: 'button',
    class: 'btn sm ghost',
    text: '▶ 逐月播放',
  });
  const monthBtns = MONTH_DATA.map((d) => el('button', {
    type: 'button',
    class: `ex-ab-mbtn${d.n === 8 ? ' peak' : ''}`,
    text: `${d.n}月`,
    onclick: () => {
      stopPlay();
      selectedN = d.n;
      syncChart();
    },
  }));
  const statsGrid = el('div', { class: 'ex-ab-stats' });

  function stopPlay() {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
      playBtn.textContent = '▶ 逐月播放';
    }
  }

  function syncChart() {
    const d = MONTH_DATA[selectedN - 1];
    rangeInput.value = String(selectedN);
    monthLabel.textContent = `第 ${selectedN} 月`;
    chartBox.innerHTML = renderChartSvg(selectedN);
    monthBtns.forEach((b, i) => b.classList.toggle('active', i + 1 === selectedN));

    const isPos = d.delta > 0;
    const deltaSign = isPos ? '+' : '';
    const deltaNote = selectedN === 12
      ? '若延续该规律，乙月增量已超 200 万，差距继续缩小'
      : isPos
        ? '差距还在拉大（D(n+1) > D(n)）'
        : '乙月增量已超 200 万，差距开始缩小！';

    statsGrid.replaceChildren(
      el('div', { class: 'ex-ab-stat' }, [
        el('div', { class: 'k', text: `甲盈利 a₁(${d.n})` }),
        el('div', { class: 'v', style: 'color:#1d4ed8', text: `${d.a1.toFixed(0)} 万` }),
        el('div', { class: 'h', style: 'color:#64748b', text: '固定月增量：+200 万' }),
      ]),
      el('div', { class: 'ex-ab-stat' }, [
        el('div', { class: 'k', text: `乙盈利 a₂(${d.n})` }),
        el('div', { class: 'v', style: 'color:#c2410c', text: `${d.a2.toFixed(2)} 万` }),
        el('div', { class: 'h', style: 'color:#64748b', text: `本月起月增量：+${(110 * Math.pow(1.1, d.n - 1)).toFixed(2)} 万` }),
      ]),
      el('div', { class: 'ex-ab-stat' }, [
        el('div', { class: 'k', text: `当前差距 D(${d.n})` }),
        el('div', { class: 'v', style: d.n === 8 ? 'color:#b45309' : 'color:#065f46', text: `${d.diff.toFixed(2)} 万` }),
        el('div', { class: 'h', style: d.n === 8 ? 'color:#b45309' : 'color:#64748b', text: d.n === 8 ? '★ 全年最大差距峰值' : 'a₁(n) − a₂(n)' }),
      ]),
      el('div', { class: 'ex-ab-stat' }, [
        el('div', { class: 'k', text: `下月变化 ΔD(${d.n})` }),
        el('div', { class: 'v', style: `color:${isPos ? '#059669' : '#dc2626'}`, text: `${deltaSign}${d.delta.toFixed(2)} 万` }),
        el('div', { class: `h ${isPos ? 'pos' : 'neg'}`, text: deltaNote }),
      ]),
    );
  }

  rangeInput.addEventListener('input', () => {
    stopPlay();
    selectedN = Number(rangeInput.value);
    syncChart();
  });

  playBtn.addEventListener('click', () => {
    if (playTimer) {
      stopPlay();
      return;
    }
    selectedN = 1;
    syncChart();
    playBtn.textContent = '⏸ 暂停';
    playTimer = setInterval(() => {
      if (selectedN >= 12) {
        stopPlay();
        return;
      }
      selectedN += 1;
      syncChart();
    }, 950);
  });

  root.appendChild(el('section', { class: 'ex-ab-card' }, [
    el('h3', { class: 'ex-ab-sec-t', text: '📈 直觉先看图：甲 vs 乙 12 个月盈利赛跑' }),
    el('p', {
      class: 'ex-ab-sec-d',
      text: '甲像匀速跑步（直线），乙像滚雪球（指数曲线）。拖动月份或点击播放，看绿色差值线段何时拉到最长！',
    }),
    chartBox,
    el('div', { class: 'ex-ab-ctrl ex-noprint' }, [
      el('div', { class: 'ex-ab-slider-row' }, [
        el('label', { text: '选择月份 n' }),
        rangeInput,
        monthLabel,
        playBtn,
      ]),
      el('div', { class: 'ex-ab-months' }, monthBtns),
    ]),
    statsGrid,
  ]));
  syncChart();

  /* 4. 核心方法总纲 */
  root.appendChild(el('section', { class: 'ex-ab-core' }, [
    el('div', { class: 'ex-ab-core-t', text: '💡 核心方法总纲（一句话点透）' }),
    el('div', {
      class: 'ex-ab-core-b',
      html: '离散数列求最大值，核心思想是<strong>作差法</strong>（类比连续函数求导看单调性）。找满足 <em>D</em>(<em>n</em>) ≥ <em>D</em>(<em>n</em> − 1) 且 <em>D</em>(<em>n</em>) ≥ <em>D</em>(<em>n</em> + 1) 的 <em>n</em>——也就是相邻项差值 <strong>Δ<em>D</em>(<em>n</em>) = <em>D</em>(<em>n</em> + 1) − <em>D</em>(<em>n</em>)</strong> 刚刚由正转负的临界点！',
    }),
  ]));

  /* 5. 五步分步精讲播放器 */
  const stepDotsWrap = el('div', { class: 'ex-ab-step-dots' });
  const toggleAllBtn = el('button', { type: 'button', class: 'btn sm ghost' });
  const stepsWrap = el('div', { class: 'ex-ab-steps' });
  const prevStepBtn = el('button', { type: 'button', class: 'btn sm ghost', text: '← 上一步' });
  const nextStepBtn = el('button', { type: 'button', class: 'btn sm', text: '下一步 →' });

  const stepEls = STEPS.map((s, idx) => el('div', {
    class: 'ex-ab-step',
    html: `
      <div class="ex-ab-step-h">
        <span class="ex-ab-step-no">${s.no}</span>
        <span class="ex-ab-step-tt">${s.title}</span>
      </div>
      <div class="ex-ab-step-bd">${s.html}</div>
    `,
  }));
  stepEls.forEach((n) => stepsWrap.appendChild(n));

  const dotBtns = STEPS.map((_, idx) => el('button', {
    type: 'button',
    class: 'ex-ab-sdot',
    text: String(idx + 1),
    onclick: () => {
      showAllSteps = false;
      stepIdx = idx;
      syncSteps();
    },
  }));
  dotBtns.forEach((b) => stepDotsWrap.appendChild(b));

  function syncSteps() {
    stepEls.forEach((node, idx) => {
      const visible = showAllSteps || idx <= stepIdx;
      node.classList.toggle('hidden-step', !visible);
      node.classList.toggle('cur', !showAllSteps && idx === stepIdx);
    });
    dotBtns.forEach((b, idx) => {
      b.classList.toggle('cur', !showAllSteps && idx === stepIdx);
      b.classList.toggle('done', showAllSteps || idx < stepIdx);
    });
    toggleAllBtn.textContent = showAllSteps ? '切换回逐条精讲' : '展开全部 5 步';
    prevStepBtn.disabled = showAllSteps || stepIdx === 0;
    nextStepBtn.disabled = showAllSteps || stepIdx === STEPS.length - 1;
    nextStepBtn.textContent = stepIdx === STEPS.length - 1 ? '已到第 5 步 ✓' : '下一步 →';
  }

  toggleAllBtn.addEventListener('click', () => {
    showAllSteps = !showAllSteps;
    syncSteps();
  });
  prevStepBtn.addEventListener('click', () => {
    if (stepIdx > 0) {
      stepIdx -= 1;
      syncSteps();
    }
  });
  nextStepBtn.addEventListener('click', () => {
    if (stepIdx < STEPS.length - 1) {
      stepIdx += 1;
      syncSteps();
    }
  });

  root.appendChild(el('section', { class: 'ex-ab-card' }, [
    el('h3', { class: 'ex-ab-sec-t', text: '🪜 五步分步精讲' }),
    el('p', { class: 'ex-ab-sec-d', text: '点击“下一步”像老师在黑板上逐行板书一样推进；打印成 A4 时会自动展开全部步骤。' }),
    el('div', { class: 'ex-ab-step-bar ex-noprint' }, [
      stepDotsWrap,
      toggleAllBtn,
    ]),
    stepsWrap,
    el('div', { class: 'ex-ab-step-acts ex-noprint' }, [
      prevStepBtn,
      nextStepBtn,
    ]),
  ]));
  syncSteps();

  /* 6. 防错专攻图解 */
  root.appendChild(el('section', { class: 'ex-ab-card' }, [
    el('h3', { class: 'ex-ab-sec-t', text: '🛡️ 防错专攻：为什么算出 n < 7.27，答案却选 8 而不是 7？' }),
    el('p', {
      class: 'ex-ab-sec-d',
      text: '很多人看到 n < 7.27 就反射性取整数 7——这是因为忘了自己列的不等式是 D(n+1) − D(n) > 0，不等式管的是“下一个月”！',
    }),
    el('div', { html: TRAP_SVG_HTML }),
    el('div', {
      class: 'ex-ab-cap',
      text: '记住口诀：ΔD(7) > 0 说明第 7 月到第 8 月还在涨，所以真正的山顶在 n = 8。',
    }),
  ]));

  /* 7. 通法迁移 */
  root.appendChild(el('section', { class: 'ex-ab-card' }, [
    el('h3', { class: 'ex-ab-sec-t', text: '🧭 通法迁移：会一题，通一类' }),
    el('p', {
      class: 'ex-ab-sec-d',
      text: '遇到离散数列求最大 / 最小项，不要硬凑导数（整数点容易漏判），直接按下面三板斧稳拿满分：',
    }),
    el('div', { class: 'ex-ab-tactic' }, [
      el('div', { class: 'ex-ab-tbox' }, [
        el('h4', { text: '1. 加减 / 等差等比混合型 → 作差法' }),
        el('p', { text: '构造 ΔD(n) = D(n+1) − D(n) ≥ 0（或 aₙ₊₁ − aₙ ≥ 0），找出最后一次增长的整数位置 k，再比较 D(k+1) 与前后项。' }),
      ]),
      el('div', { class: 'ex-ab-tbox' }, [
        el('h4', { text: '2. 乘除阶乘 / 幂次连乘型 → 作商法' }),
        el('p', { text: '各项同号（正项数列）时，列 aₙ₊₁ / aₙ ≥ 1 消去阶乘与高次幂，同样看“最后一次比值 ≥ 1”把巅峰递给哪一项。' }),
      ]),
    ]),
    el('div', {
      style: 'margin-top:11px;padding:10px 12px;border-radius:12px;background:#fffaf2;border:1px solid #f0e4d4;font-size:12.8px;color:#5c4b42;line-height:1.7',
      text: '3. 交卷前 10 秒验算习惯：把算出来的临界整数左右三项（本题是 n = 7, 8, 9）代回原式算一次，峰顶谁最大一眼定乾坤！',
    }),
  ]));

  /* 8. 趁热打铁 · 巩固小测 */
  const quizHost = el('div');
  root.appendChild(quizHost);
  mountExampleQuiz(quizHost, 'math-ab-company');

  /* 9. 底部跳转按钮 */
  root.appendChild(el('div', { class: 'row-between ex-noprint', style: 'gap:8px;flex-wrap:wrap;padding:2px 2px 8px' }, [
    el('button', {
      type: 'button',
      class: 'btn sm ghost',
      text: '📐 去数学直觉实验室',
      onclick: () => navigate('#/math-trig-lab'),
    }),
    el('button', {
      type: 'button',
      class: 'btn sm',
      text: '📖 回到例题精讲',
      onclick: () => navigate('#/examples/math'),
    }),
  ]));

  /* 阅读进度条 */
  const bar = el('div', { class: 'ex-ab-progress ex-noprint' }, [el('i')]);
  const fill = bar.firstChild;
  const onScroll = () => {
    if (!root.isConnected) return;
    const span = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.max(0, Math.min(1, window.scrollY / span));
    fill.style.width = `${(p * 100).toFixed(1)}%`;
  };

  view.innerHTML = '';
  view.appendChild(root);
  document.body.appendChild(bar);
  window.addEventListener('scroll', onScroll, { passive: true });
  requestAnimationFrame(onScroll);

  return () => {
    stopPlay();
    window.removeEventListener('scroll', onScroll);
    bar.remove();
  };
}
