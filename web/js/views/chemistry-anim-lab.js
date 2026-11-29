/* 化学微观动画与有声导读馆（v2：柔和神经配音 + 基础/进阶双档切换 + 时间轴声画同步）
 *
 * 1. 体系化 6 大模块（必修一 → 选必一 → 有机），全员接入 Xiaoxiao 柔和神经配音 MP3 + 逐句高亮字幕
 * 2. 「离子反应」「氧化还原」率先上线 ✨ 进阶精装版（2× HiDPI 立体球体、104.5° V 型水分子、电子跃迁半径变化、双线桥流动）
 * 3. 每主题配套 SVG 思维导图、核心公式/口诀、高频易错提醒、微探究任务与精选视频/PhET 仿真/站内练习链接
 */

import { el, toast } from '../ui.js';
import { navigate } from '../router.js';
import { FS, canvasHud } from '../lab-canvas.js';
import { mountLabBonus } from '../lab-bonus.js';
import { CHEM_ROADMAP, CHEM_UNITS } from '../chemistry-anim-data.js';
import {
  setupHiDpiCanvas,
  loadAudioManifest,
  activeCueIndex,
  createMediaPlayer,
  playSoftChime,
} from '../media-stage.js';
import { PRO_UNITS, PRO_CHALLENGES, drawProChemScene } from '../chem-pro-scenes.js';

const WATCHED_KEY = 'chem.anim.watched.v1';
const BADGE_KEY = 'chem.anim.badges.v1';

const ELEMENTS_18 = [
  null,
  { sym: 'H', name: '氢', shells: [1], group: 'IA', period: 1, kind: '非金属', r: 37 },
  { sym: 'He', name: '氦', shells: [2], group: '0 族', period: 1, kind: '稀有气体', r: 31 },
  { sym: 'Li', name: '锂', shells: [2, 1], group: 'IA', period: 2, kind: '活泼金属', r: 152 },
  { sym: 'Be', name: '铍', shells: [2, 2], group: 'IIA', period: 2, kind: '金属', r: 112 },
  { sym: 'B', name: '硼', shells: [2, 3], group: 'IIIA', period: 2, kind: '非金属', r: 85 },
  { sym: 'C', name: '碳', shells: [2, 4], group: 'IVA', period: 2, kind: '非金属', r: 77 },
  { sym: 'N', name: '氮', shells: [2, 5], group: 'VA', period: 2, kind: '非金属', r: 70 },
  { sym: 'O', name: '氧', shells: [2, 6], group: 'VIA', period: 2, kind: '活泼非金属', r: 66 },
  { sym: 'F', name: '氟', shells: [2, 7], group: 'VIIA', period: 2, kind: '最强非金属', r: 64 },
  { sym: 'Ne', name: '氖', shells: [2, 8], group: '0 族', period: 2, kind: '稀有气体', r: 38 },
  { sym: 'Na', name: '钠', shells: [2, 8, 1], group: 'IA', period: 3, kind: '活泼金属', r: 186 },
  { sym: 'Mg', name: '镁', shells: [2, 8, 2], group: 'IIA', period: 3, kind: '金属', r: 160 },
  { sym: 'Al', name: '铝', shells: [2, 8, 3], group: 'IIIA', period: 3, kind: '两性金属', r: 143 },
  { sym: 'Si', name: '硅', shells: [2, 8, 4], group: 'IVA', period: 3, kind: '半导体', r: 117 },
  { sym: 'P', name: '磷', shells: [2, 8, 5], group: 'VA', period: 3, kind: '非金属', r: 110 },
  { sym: 'S', name: '硫', shells: [2, 8, 6], group: 'VIA', period: 3, kind: '非金属', r: 104 },
  { sym: 'Cl', name: '氯', shells: [2, 8, 7], group: 'VIIA', period: 3, kind: '活泼非金属', r: 99 },
  { sym: 'Ar', name: '氩', shells: [2, 8, 8], group: '0 族', period: 3, kind: '稀有气体', r: 71 },
];

const CSS = `
.ca-wrap{display:flex;flex-direction:column;gap:14px}
.ca-hero{padding:18px 18px 16px;border-radius:18px;
  background:linear-gradient(135deg,#ecfdf5 0%,#f0fdfa 52%,#eff6ff 100%);
  border:1px solid #a7f3d0}
.ca-kicker{font-size:11px;font-weight:800;letter-spacing:.12em;color:#0f766e;text-transform:uppercase}
.ca-hero h2{margin:6px 0 6px;font-size:20px;font-weight:900;color:#064e3b;line-height:1.3}
.ca-hero p{margin:0;font-size:12.8px;line-height:1.7;color:#334155}
.ca-prog{display:flex;gap:8px;flex-wrap:wrap;margin-top:11px;align-items:center}
.ca-pill{font-size:11px;font-weight:800;color:#065f46;background:#fff;border:1px solid #a7f3d0;
  border-radius:999px;padding:3px 10px}
.ca-pill.pro{color:#92400e;background:#fffbeb;border-color:#fcd34d}
.ca-tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
@media(min-width:620px){.ca-tabs{grid-template-columns:repeat(3,minmax(0,1fr))}}
.ca-tab{text-align:left;padding:11px 12px;border-radius:14px;background:#fff;border:1.5px solid var(--line);
  cursor:pointer;display:flex;flex-direction:column;gap:4px;transition:border-color .15s,background .15s}
.ca-tab.active{background:#f0fdfa;border-color:#0d9488;box-shadow:0 4px 14px -8px rgba(13,148,136,.45)}
.ca-tab-top{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}
.ca-tab-stage{font-size:10px;font-weight:800;color:#0f766e;background:#ccfbf1;border-radius:6px;padding:1px 6px}
.ca-tab-pro{font-size:10px;font-weight:900;color:#b45309;background:#fef3c7;border:1px solid #fcd34d;border-radius:999px;padding:1px 7px}
.ca-tab-ttl{font-size:13px;font-weight:900;color:#1e293b;line-height:1.35}
.ca-tab-sub{font-size:11px;color:#64748b}
.ca-stage{background:#fff;border:1px solid var(--line);border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:11px}
.ca-stage-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap}
.ca-stage-head h3{margin:0;font-size:17px;font-weight:900;color:#0f172a}
.ca-stage-sub{font-size:12px;color:#64748b;margin-top:3px}
.ca-tier-switch{display:inline-flex;background:#f1f5f9;border-radius:999px;padding:3px;border:1px solid #e2e8f0;gap:3px}
.ca-tier-switch button{font:inherit;font-size:11.5px;font-weight:800;padding:5px 11px;border-radius:999px;border:0;background:transparent;color:#64748b;cursor:pointer}
.ca-tier-switch button.on{background:#0f766e;color:#fff;box-shadow:0 2px 6px rgba(15,118,110,.25)}
.ca-tier-switch button.on.pro-btn{background:linear-gradient(135deg,#d97706,#0d9488)}
.ca-canvas-box{position:relative;border-radius:14px;overflow:hidden;background:#0b1222;border:1px solid #1e293b}
.ca-canvas-box canvas{display:block;width:100%;height:auto}
.ca-scrub-row{display:flex;align-items:center;gap:10px;font-size:11.5px;font-weight:800;color:#475569}
.ca-scrub-row input[type=range]{flex:1;accent-color:#0d9488;cursor:pointer}
.ca-subtitle{background:#0f172a;color:#f8fafc;border-radius:12px;padding:11px 13px;font-size:13px;line-height:1.65;border-left:4px solid #14b8a6}
.ca-subtitle .sc-ttl{font-size:11.5px;font-weight:800;color:#5eead4;margin-bottom:4px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}
.ca-cues{margin-top:6px;font-size:12.5px;line-height:1.75;color:#94a3b8}
.ca-cue{transition:color .18s ease,background .18s ease;padding:1px 3px;border-radius:4px}
.ca-cue.active{color:#fef08a;background:rgba(20,184,166,0.22);font-weight:700}
.ca-controls{display:flex;gap:7px;flex-wrap:wrap;align-items:center}
.ca-controls button{font:inherit;font-size:12.5px;font-weight:800;padding:8px 12px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#1e293b;cursor:pointer}
.ca-controls button.primary{background:#0d9488;color:#fff;border-color:#0d9488}
.ca-controls button.on{background:#eff6ff;color:#1d4ed8;border-color:#93c5fd}
.ca-steps{display:flex;gap:6px;flex-wrap:wrap}
.ca-step{font-size:11.5px;font-weight:700;padding:5px 10px;border-radius:999px;border:1px solid #e2e8f0;background:#f8fafc;color:#475569;cursor:pointer}
.ca-step.active{background:#0d9488;color:#fff;border-color:#0d9488}
.ca-step.done{background:#ecfdf5;color:#047857;border-color:#a7f3d0}
.ca-slider{display:flex;align-items:center;gap:10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:9px 12px;flex-wrap:wrap}
.ca-slider label{font-size:12.5px;font-weight:800;color:#334155}
.ca-slider input[type=range]{flex:1;min-width:140px;accent-color:#0d9488}
.ca-slider .val{font-size:13px;font-weight:900;color:#0f766e;min-width:64px;text-align:right}
.ca-quest{border-radius:12px;padding:11px 13px;background:#fffbeb;border:1px solid #fcd34d;font-size:12.5px;line-height:1.65;color:#78350f}
.ca-quest.done{background:#ecfdf5;border-color:#6ee7b7;color:#065f46}
.ca-quest b{display:block;margin-bottom:3px;font-size:13px}
.ca-card{background:#fff;border:1px solid var(--line);border-radius:18px;padding:15px}
.ca-card h4{margin:0 0 10px;font-size:15px;font-weight:900;color:#1e293b}
.ca-mind svg{display:block;width:100%;height:auto}
.ca-grid2{display:grid;grid-template-columns:1fr;gap:10px;margin-top:12px}
@media(min-width:580px){.ca-grid2{grid-template-columns:1fr 1fr}}
.ca-box{border-radius:12px;padding:12px 13px;font-size:12.5px;line-height:1.7}
.ca-box.formula{background:#f0fdfa;border:1px solid #99f6e4;color:#134e4a}
.ca-box.pitfall{background:#fff7ed;border:1px solid #fed7aa;color:#7c2d12}
.ca-box b{display:block;margin-bottom:5px;font-size:13px}
.ca-box ul{margin:0;padding-left:18px}
.ca-box li{margin-bottom:5px}
.ca-res-list{display:flex;flex-direction:column;gap:8px}
.ca-res{display:flex;align-items:center;gap:11px;padding:11px 12px;border-radius:13px;
  border:1px solid #e2e8f0;background:#fcfaf5;text-decoration:none;color:inherit;cursor:pointer;transition:border-color .15s}
.ca-res:hover{border-color:#0d9488}
.ca-res-badge{flex:0 0 auto;font-size:11px;font-weight:800;padding:4px 9px;border-radius:8px;white-space:nowrap}
.ca-res-badge.video{background:#fee2e2;color:#b91c1c}
.ca-res-badge.sim{background:#dbeafe;color:#1d4ed8}
.ca-res-badge.platform{background:#fef3c7;color:#92400e}
.ca-res-badge.internal{background:#d1fae5;color:#065f46}
.ca-res-ttl{font-size:13px;font-weight:800;color:#1e293b}
.ca-res-desc{font-size:11.5px;color:#64748b;margin-top:2px}
.ca-res-go{margin-left:auto;font-size:16px;color:#94a3b8;flex:0 0 auto}
`;

function loadSet(key) {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || '[]');
    return new Set(Array.isArray(raw) ? raw : []);
  } catch {
    return new Set();
  }
}

function saveSet(key, set) {
  try { localStorage.setItem(key, JSON.stringify([...set])); } catch { /* ignore */ }
}

function fmtTime(sec) {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildMindmapSvg(mindmap) {
  const branches = mindmap.branches || [];
  const positions = [
    { x: 14, y: 14, cx: 222, cy: 70 },
    { x: 478, y: 14, cx: 478, cy: 70 },
    { x: 14, y: 158, cx: 222, cy: 214 },
    { x: 478, y: 158, cx: 478, cy: 214 },
  ];
  const lines = [];
  const boxes = [];
  branches.slice(0, 4).forEach((b, i) => {
    const p = positions[i];
    const col = b.color || '#0f766e';
    lines.push(`<path d="M350 142 Q${(350 + p.cx) / 2} ${p.cy} ${p.cx} ${p.cy}" fill="none" stroke="${col}" stroke-width="2.2" stroke-opacity="0.55"/>`);
    const itemsSvg = (b.items || []).slice(0, 4).map((txt, idx) => (
      `<text x="${p.x + 12}" y="${p.y + 44 + idx * 20}" font-size="11.5" fill="#334155">• ${escapeXml(txt)}</text>`
    )).join('');
    boxes.push(
      `<rect x="${p.x}" y="${p.y}" width="208" height="122" rx="12" fill="#ffffff" stroke="${col}" stroke-width="1.5"/>`
      + `<rect x="${p.x}" y="${p.y}" width="208" height="26" rx="12" fill="${col}" fill-opacity="0.12"/>`
      + `<text x="${p.x + 12}" y="${p.y + 18}" font-size="12.5" font-weight="800" fill="${col}">${escapeXml(b.title)}</text>`
      + itemsSvg,
    );
  });
  return `
    <svg viewBox="0 0 700 294" role="img" aria-label="${escapeXml(mindmap.center)}思维导图">
      <rect x="0" y="0" width="700" height="294" rx="14" fill="#f8fafc"/>
      ${lines.join('')}
      ${boxes.join('')}
      <rect x="258" y="114" width="184" height="56" rx="28" fill="#0f766e" stroke="#5eead4" stroke-width="2.5"/>
      <text x="350" y="147" text-anchor="middle" font-size="14" font-weight="900" fill="#ffffff">${escapeXml(mindmap.center)}</text>
    </svg>
  `;
}

/* ---------- 基础版 Canvas 微观动画（全部 6 单元速览模式） ---------- */
function drawBasicChemScene(ctx, unitId, mode, val, t) {
  const W = 740;
  const H = 340;
  ctx.clearRect(0, 0, W, H);
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0f172a');
  bg.addColorStop(1, '#132a36');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(148,163,184,0.08)';
  ctx.lineWidth = 1;
  for (let x = 40; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 40; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

  if (unitId === 'mole') drawMole(ctx, mode, val, t);
  else if (unitId === 'ionic') drawIonicBasic(ctx, mode, val, t);
  else if (unitId === 'redox') drawRedoxBasic(ctx, mode, val, t);
  else if (unitId === 'periodic') drawPeriodic(ctx, mode, val, t);
  else if (unitId === 'equilibrium') drawEquilibrium(ctx, mode, val, t);
  else if (unitId === 'organic') drawOrganic(ctx, mode, val, t);
  else if (unitId === 'battery') drawProChemScene(ctx, 'battery', mode, val, t, 0.5);
}

function drawParticle(ctx, x, y, r, color, label) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (label) {
    ctx.fillStyle = '#ffffff';
    ctx.font = FS.small;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y + 1);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }
}

function drawMole(ctx, mode, n, t) {
  const count = Math.round(n * 14);
  const massH2O = (n * 18).toFixed(1);
  const volGas = (n * 22.4).toFixed(1);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 98, 240, 200);
  for (let i = 0; i < count; i++) {
    const px = 54 + ((i * 53 + t * (28 + (i % 5) * 9)) % 204);
    const py = 116 + ((i * 37 + Math.sin(t * 2 + i) * 26 + 150) % 164);
    drawParticle(ctx, px, py, 9, i % 2 ? '#38bdf8' : '#2dd4bf', '');
  }
  ctx.fillStyle = '#bae6fd';
  ctx.font = FS.label;
  ctx.fillText(`微观粒子: ${(n * 6.02).toFixed(2)}×10²³`, 36, 86);

  ctx.beginPath();
  ctx.arc(370, 198, 52, 0, Math.PI * 2);
  ctx.fillStyle = '#0d9488';
  ctx.fill();
  ctx.strokeStyle = '#5eead4';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = FS.hud;
  ctx.textAlign = 'center';
  ctx.fillText(`n = ${n.toFixed(1)}`, 370, 194);
  ctx.font = FS.label;
  ctx.fillText('mol', 370, 222);
  ctx.textAlign = 'left';

  ctx.strokeStyle = '#5eead4';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(282, 198); ctx.lineTo(314, 198); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(426, 198); ctx.lineTo(462, 198); ctx.stroke();

  const rx = 472;
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  ctx.strokeRect(rx, 98, 234, 200);
  if (mode === 'gas') {
    const barW = Math.min(200, (n / 3) * 200);
    ctx.fillStyle = 'rgba(251,191,36,0.28)';
    ctx.fillRect(rx + 17, 136, barW, 90);
    ctx.strokeStyle = '#fbbf24';
    ctx.strokeRect(rx + 17, 136, barW, 90);
    ctx.fillStyle = '#fef3c7';
    ctx.font = FS.hudSub;
    ctx.fillText(`标况体积 ${volGas} L`, rx + 18, 264);
  } else if (mode === 'solution') {
    const h = Math.min(130, 50 + n * 24);
    ctx.fillStyle = 'rgba(167,139,250,0.42)';
    ctx.fillRect(rx + 42, 272 - h, 150, h);
    ctx.fillStyle = '#ede9fe';
    ctx.font = FS.hudSub;
    ctx.fillText(`1 L 溶液 c=${n.toFixed(1)} M`, rx + 20, 128);
  } else {
    ctx.fillStyle = '#fef3c7';
    ctx.font = FS.hudSub;
    ctx.fillText(`H₂O 质量: ${massH2O} g`, rx + 18, 158);
    ctx.fillText(`标况气体: ${volGas} L`, rx + 18, 206);
    ctx.fillText(`1L 浓度: ${n.toFixed(1)} mol/L`, rx + 18, 254);
  }
  canvasHud(ctx, {
    x: 16, y: 12,
    lines: [{ text: '枢纽换算：n = m/M = V/22.4 = N/Nₐ = cV', font: FS.label, color: '#5eead4' }],
  });
}

function drawIonicBasic(ctx, mode, pct, t) {
  const ratio = pct / 100;
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(80, 96); ctx.lineTo(80, 304); ctx.lineTo(440, 304); ctx.lineTo(440, 96);
  ctx.stroke();
  ctx.fillStyle = 'rgba(56,189,248,0.16)';
  ctx.fillRect(82, 124, 356, 178);
  for (let i = 0; i < 6; i++) {
    const x = 110 + ((i * 62 + Math.sin(t * 1.6 + i) * 32 + 280) % 290);
    const y = 152 + ((i * 39 + Math.cos(t * 1.4 + i * 2) * 20 + 110) % 98);
    drawParticle(ctx, x, y, 15, i % 2 ? '#60a5fa' : '#34d399', i % 2 ? 'Na⁺' : 'Cl⁻');
  }
  const pptCount = Math.round(ratio * 10);
  for (let i = 0; i < pptCount; i++) {
    drawParticle(ctx, 116 + i * 29, 286 - (i % 2) * 14, 12, '#f8fafc', '');
  }
  if (mode === 'conditions') {
    for (let i = 0; i < 5; i++) {
      const bx = 150 + i * 52 + Math.sin(t * 3 + i) * 6;
      const by = 252 - ((t * 48 + i * 35) % 130);
      ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI * 2);
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2; ctx.stroke();
    }
  }
  canvasHud(ctx, {
    x: 724, y: 18, align: 'right',
    lines: [
      { text: '基础速览：Ba²⁺ + SO₄²⁻ = BaSO₄↓', font: FS.hudSub, color: '#fde047' },
      { text: `反应进度 ${pct}% · 可切「✨ 进阶精装版」`, font: FS.small, color: '#5eead4' },
    ],
  });
}

function drawRedoxBasic(ctx, mode, pct, t) {
  const p = pct / 100;
  drawParticle(ctx, 160, 186, 48, '#f59e0b', mode === 'bridge' ? 'Cu' : 'Na');
  drawParticle(ctx, 580, 186, 48, '#22c55e', mode === 'bridge' ? 'NO₃⁻' : 'Cl');
  const animP = p * 0.7 + ((t * 0.45) % 1) * 0.3;
  const ex = 210 + (530 - 210) * animP;
  const ey = 186 - Math.sin(animP * Math.PI) * 95;
  ctx.strokeStyle = 'rgba(250,204,21,0.55)';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(210, 186);
  ctx.quadraticCurveTo(370, 62, 530, 186);
  ctx.stroke();
  ctx.setLineDash([]);
  drawParticle(ctx, ex, ey, 14, '#facc15', 'e⁻');
  canvasHud(ctx, {
    x: 16, y: 12,
    lines: [
      { text: '基础速览：升 · 失 · 氧  →  降 · 得 · 还', font: FS.label, color: '#fde047' },
      { text: '点右上角可切换「✨ 进阶精装版」看壳层跃迁与双线桥', font: FS.small, color: '#bae6fd' },
    ],
  });
}

function drawPeriodic(ctx, mode, zRaw, t) {
  const z = Math.max(1, Math.min(18, Math.round(zRaw)));
  const elInfo = ELEMENTS_18[z];
  const cx = 230;
  const cy = 184;
  drawParticle(ctx, cx, cy, 24, '#ef4444', `+${z}`);
  const radii = [54, 88, 122];
  elInfo.shells.forEach((cnt, layer) => {
    const r = radii[layer];
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = layer === elInfo.shells.length - 1 ? '#38bdf8' : 'rgba(148,163,184,0.45)';
    ctx.lineWidth = layer === elInfo.shells.length - 1 ? 2.4 : 1.5;
    ctx.stroke();
    for (let i = 0; i < cnt; i++) {
      const ang = (i / cnt) * Math.PI * 2 + t * (1.2 - layer * 0.25);
      drawParticle(ctx, cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 7, layer === elInfo.shells.length - 1 ? '#38bdf8' : '#fde047', '');
    }
  });
  canvasHud(ctx, {
    x: 724, y: 26, align: 'right',
    lines: [
      { text: `${z} 号 ${elInfo.sym}（${elInfo.name}）· ${elInfo.kind}`, font: FS.hud, color: '#5eead4' },
      { text: `第 ${elInfo.period} 周期 · ${elInfo.group} 族`, font: FS.hudSub, color: '#f8fafc' },
      { text: `电子排布：${elInfo.shells.join(' - ')}`, font: FS.label, color: '#fde047' },
      { text: `原子半径参考：${elInfo.r} pm`, font: FS.small, color: '#93c5fd' },
    ],
  });
}

function drawEquilibrium(ctx, mode, tempK, t) {
  const speed = (tempK - 220) / 140;
  const catalystOn = mode === 'catalyst';
  ctx.strokeStyle = '#60a5fa';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 102, 300, 206);
  const redCount = Math.round(6 + ((tempK - 300) / 400) * 6);
  for (let i = 0; i < 14; i++) {
    const isReactant = i < redCount;
    const x = 44 + Math.abs(Math.sin(t * speed * (0.7 + (i % 4) * 0.2) + i * 1.7)) * 260;
    const y = 122 + Math.abs(Math.cos(t * speed * (0.6 + (i % 3) * 0.25) + i * 2.3)) * 166;
    drawParticle(ctx, x, y, 10, isReactant ? '#f97316' : '#2dd4bf', '');
  }
  ctx.fillStyle = '#e2e8f0';
  ctx.font = FS.small;
  ctx.fillText(`橙=反应物(${redCount})  青=产物(${14 - redCount})`, 26, 92);

  const gx = 356;
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(gx, 300); ctx.lineTo(712, 300); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(gx, 106); ctx.lineTo(gx, 300); ctx.stroke();

  if (mode === 'collision' || mode === 'catalyst') {
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(gx + 10, 242);
    ctx.bezierCurveTo(gx + 110, 242, gx + 140, 114, gx + 200, 114);
    ctx.bezierCurveTo(gx + 260, 114, gx + 270, 266, gx + 340, 266);
    ctx.stroke();
    if (catalystOn) {
      ctx.strokeStyle = '#2dd4bf';
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(gx + 10, 242);
      ctx.bezierCurveTo(gx + 110, 242, gx + 140, 174, gx + 200, 174);
      ctx.bezierCurveTo(gx + 260, 174, gx + 270, 266, gx + 340, 266);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#5eead4';
      ctx.font = FS.small;
      ctx.fillText('催化剂降低活化能 Ea', gx + 128, 166);
    }
  } else {
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(gx + 10, 126); ctx.quadraticCurveTo(gx + 130, 206, gx + 340, 206); ctx.stroke();
    ctx.strokeStyle = '#2dd4bf';
    ctx.beginPath(); ctx.moveTo(gx + 10, 286); ctx.quadraticCurveTo(gx + 130, 206, gx + 340, 206); ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.font = FS.label;
    ctx.fillText('v正 = v逆 ≠ 0', gx + 190, 194);
  }
  canvasHud(ctx, {
    x: 16, y: 10,
    lines: [{ text: `温度 T = ${tempK} K · 放热反应升温向逆向移动`, font: FS.label, color: '#fde047' }],
  });
}

function drawOrganic(ctx, mode, stageRaw, t) {
  const stage = Math.max(1, Math.min(4, Math.round(stageRaw)));
  const names = [
    '',
    '① 乙烯 CH₂=CH₂（碳碳双键 · 易加成）',
    '② 乙醇 CH₃CH₂OH（羟基 -OH · 催化氧化）',
    '③ 乙醛 CH₃CHO（醛基 -CHO · 银镜反应）',
    '④ 乙酸 CH₃COOH（羧基 -COOH · 酯化）',
  ];
  const c1x = 240;
  const c2x = 410;
  const cy = 196;
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(c1x, cy); ctx.lineTo(c2x, cy); ctx.stroke();
  if (stage === 1) {
    const pulse = Math.sin(t * 3) * 2;
    ctx.strokeStyle = '#38bdf8';
    ctx.beginPath(); ctx.moveTo(c1x, cy - 12 - pulse); ctx.lineTo(c2x, cy - 12 - pulse); ctx.stroke();
  }
  drawParticle(ctx, c1x, cy, 30, '#334155', 'C');
  drawParticle(ctx, c2x, cy, 30, '#334155', 'C');
  const fx = 556;
  const fy = 196 + Math.sin(t * 2.2) * 4;
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(c2x + 30, cy); ctx.lineTo(fx - 38, fy); ctx.stroke();
  const groupTag = stage === 1 ? 'C=C' : stage === 2 ? '-OH' : stage === 3 ? '-CHO' : '-COOH';
  const groupCol = stage === 1 ? '#0ea5e9' : stage === 2 ? '#10b981' : stage === 3 ? '#f59e0b' : '#ef4444';
  drawParticle(ctx, fx, fy, 42, groupCol, groupTag);
  ctx.fillStyle = mode === 'ester' ? '#fde047' : '#cbd5e1';
  ctx.font = mode === 'ester' ? FS.hudSub : FS.label;
  ctx.fillText(mode === 'ester' ? '示踪口诀：羧酸脱 -OH，醇脱 -H（¹⁸O 留在酯中）' : '碳骨架不变，真正决定化学性质的是右侧官能团按钮', 76, 304);
  canvasHud(ctx, { x: 16, y: 12, lines: [{ text: names[stage], font: FS.hudSub, color: '#5eead4' }] });
}

/* ---------- 主视图 ---------- */
export async function renderChemistryAnimLab(view) {
  const watched = loadSet(WATCHED_KEY);
  const badges = loadSet(BADGE_KEY);
  let manifest = null;
  let unitIdx = CHEM_UNITS.length - 1; // 默认落到最新的「手机/电动车锂离子电池」高二深度专栏
  let sceneIdx = 0;
  let tier = 'pro'; // 'basic' | 'pro'
  let chimeOn = true;
  let sliderVal = CHEM_UNITS[unitIdx].slider.value;
  let rafId = 0;
  let autoNextTimer = null;
  let destroyed = false;

  const root = el('div', { class: 'ca-wrap' });
  const st = document.createElement('style');
  st.textContent = CSS;
  root.appendChild(st);

  root.appendChild(el('div', { class: 'topbar' }, [
    el('button', { class: 'back', text: '‹', onclick: () => navigate('#/subjects') }),
    el('div', { style: 'flex:1;min-width:0' }, [
      el('h1', { text: '化学动画与有声导读' }),
      el('div', { class: 'sub', text: '7 单元含锂电池专栏 · 基础/高二深度双档' }),
    ]),
  ]));

  const heroStats = el('div', { class: 'ca-prog' });
  root.appendChild(el('section', { class: 'ca-hero' }, [
    el('div', { class: 'ca-kicker', text: 'Chemistry Visual Studio · v2.5 高二深度电化学版' }),
    el('h2', { text: CHEM_ROADMAP.title }),
    el('p', { text: CHEM_ROADMAP.intro }),
    heroStats,
  ]));

  const tabsHost = el('div', { class: 'ca-tabs' });
  const stageHost = el('section', { class: 'ca-stage' });
  const mindHost = el('section', { class: 'ca-card' });
  const resHost = el('section', { class: 'ca-card' });
  root.append(tabsHost, stageHost, mindHost, resHost);

  let canvasEl = null;
  let scrubInput = null;
  let timeLabel = null;
  let cueNodes = [];
  let questBox = null;

  function currentUnit() { return CHEM_UNITS[unitIdx]; }
  function currentScene() { return currentUnit().scenes[sceneIdx]; }
  function useProNow() {
    return tier === 'pro' && PRO_UNITS.has(currentUnit().id);
  }
  function currentClip() {
    const uid = currentUnit().id;
    if (useProNow()) {
      const proArr = manifest?.proUnits?.[uid];
      if (Array.isArray(proArr) && proArr[sceneIdx]) return proArr[sceneIdx];
    }
    const arr = manifest?.units?.[uid];
    return Array.isArray(arr) ? arr[sceneIdx] || null : null;
  }
  function sceneTexts() {
    const sc = currentScene();
    const isPro = useProNow();
    return {
      title: (isPro && sc.proTitle) || sc.title,
      caption: (isPro && sc.proCaption) || sc.caption,
      voice: (isPro && sc.proVoice) || sc.voice,
    };
  }

  function clearAutoNext() {
    if (autoNextTimer) { clearTimeout(autoNextTimer); autoNextTimer = null; }
  }

  const player = createMediaPlayer({
    onEnded: () => {
      if (destroyed) return;
      const u = currentUnit();
      if (sceneIdx < u.scenes.length - 1) {
        clearAutoNext();
        autoNextTimer = setTimeout(() => {
          if (destroyed) return;
          if (chimeOn) playSoftChime(680);
          sceneIdx += 1;
          loadCurrentScene(true);
        }, 900);
      } else {
        watched.add(u.id);
        saveSet(WATCHED_KEY, watched);
        if (chimeOn) playSoftChime(880);
        updateHeroStats();
        renderTabs();
        renderStage();
        toast(`🎉 「${u.title}」已学完！下方可看思维导图或直达刷题`);
      }
    },
    onTick: (cur, dur) => {
      syncScrubAndCues(cur, dur);
    },
  });

  function syncScrubAndCues(cur, dur) {
    const safeDur = Math.max(1, dur || 1);
    if (scrubInput && document.activeElement !== scrubInput) {
      scrubInput.value = String(Math.min(1000, Math.round((cur / safeDur) * 1000)));
    }
    if (timeLabel) {
      timeLabel.textContent = `${fmtTime(cur)} / ${fmtTime(safeDur)}`;
    }
    const clip = currentClip();
    const cues = clip?.cues;
    if (cueNodes.length && cues) {
      const activeIdx = activeCueIndex(cues, cur);
      cueNodes.forEach((node, i) => node.classList.toggle('active', i === activeIdx));
    }
  }

  function loadCurrentScene(autoPlay = false) {
    clearAutoNext();
    const sc = currentScene();
    const tx = sceneTexts();
    const clip = currentClip();
    player.load(clip, tx.voice, sc.sec);
    renderStage();
    if (autoPlay) {
      player.play();
      renderStage();
    }
  }

  function updateHeroStats() {
    heroStats.replaceChildren(
      el('span', { class: 'ca-pill', text: `📚 已学 ${watched.size} / ${CHEM_UNITS.length} 单元` }),
      el('span', { class: 'ca-pill pro', text: `✨ 全 ${CHEM_UNITS.length} 单元高二深度精装已就绪` }),
      el('span', { class: 'ca-pill', text: manifest ? '🎙️ 全馆 Yunyang 专业播音已就绪' : '🎙️ 加载配音中…' }),
    );
  }

  function renderTabs() {
    tabsHost.replaceChildren(...CHEM_UNITS.map((u, idx) => {
      const hasPro = PRO_UNITS.has(u.id);
      return el('button', {
        type: 'button',
        class: `ca-tab${idx === unitIdx ? ' active' : ''}`,
        onclick: () => {
          if (idx === unitIdx) return;
          clearAutoNext();
          player.pause();
          unitIdx = idx;
          sceneIdx = 0;
          tier = PRO_UNITS.has(u.id) ? 'pro' : 'basic';
          sliderVal = u.slider.value;
          loadCurrentScene(false);
          renderAll();
        },
      }, [
        el('div', { class: 'ca-tab-top' }, [
          el('span', { class: 'ca-tab-stage', text: `${u.order}. ${u.stage.split(' · ')[0]}` }),
          hasPro
            ? el('span', { class: 'ca-tab-pro', text: badges.has(u.id) ? '✨ 进阶 ✓' : '✨ 进阶精装' })
            : el('span', { style: 'font-size:11px;color:#0f766e;font-weight:800', text: watched.has(u.id) ? '✓ 已学' : u.durationLabel }),
        ]),
        el('div', { class: 'ca-tab-ttl', text: `${u.icon} ${u.title}` }),
        el('div', { class: 'ca-tab-sub', text: u.subtitle }),
      ]);
    }));
  }

  function checkQuest() {
    const u = currentUnit();
    const q = PRO_CHALLENGES[u.id];
    if (!q || !questBox) return;
    if (!badges.has(u.id) && q.check(sliderVal)) {
      badges.add(u.id);
      saveSet(BADGE_KEY, badges);
      if (chimeOn) playSoftChime(940);
      toast(q.successText);
      renderTabs();
      renderQuestBox();
    }
  }

  function renderQuestBox() {
    const u = currentUnit();
    const q = PRO_CHALLENGES[u.id];
    if (!q || !questBox) return;
    const done = badges.has(u.id);
    questBox.className = `ca-quest${done ? ' done' : ''}`;
    questBox.replaceChildren(
      el('b', { text: done ? `🏅 ${q.title}（已达成）` : `🎯 ${q.title}` }),
      el('span', { text: done ? q.successText : q.prompt }),
    );
  }

  function renderStage() {
    const u = currentUnit();
    const sc = currentScene();
    const tx = sceneTexts();
    const clip = currentClip();
    const hasPro = PRO_UNITS.has(u.id);
    const isPro = useProNow();
    const playing = player.isPlaying();
    const cur = player.getCurrentTime();
    const dur = player.getDuration();

    canvasEl = el('canvas', { width: 740, height: 340 });
    scrubInput = el('input', {
      type: 'range',
      min: '0',
      max: '1000',
      value: String(Math.min(1000, Math.round((cur / Math.max(1, dur)) * 1000))),
      oninput: (e) => {
        const targetSec = (Number(e.target.value) / 1000) * player.getDuration();
        player.seek(targetSec);
      },
    });
    timeLabel = el('span', { text: `${fmtTime(cur)} / ${fmtTime(dur)}` });

    const cues = clip?.cues || [{ start: 0, end: sc.sec, text: tx.voice }];
    const activeIdx = activeCueIndex(cues, cur);
    cueNodes = cues.map((c, i) => el('span', {
      class: `ca-cue${i === activeIdx ? ' active' : ''}`,
      text: c.text,
      onclick: () => player.seek(c.start),
      style: 'cursor:pointer',
      title: '点击跳到本句播放',
    }));

    const valSpan = el('span', { class: 'val', text: `${sliderVal} ${u.slider.unit}` });
    const rangeInput = el('input', {
      type: 'range',
      min: String(u.slider.min),
      max: String(u.slider.max),
      step: String(u.slider.step),
      value: String(sliderVal),
      oninput: (e) => {
        sliderVal = Number(e.target.value);
        valSpan.textContent = `${sliderVal} ${u.slider.unit}`;
        checkQuest();
      },
    });

    const tierControl = hasPro
      ? el('div', { class: 'ca-tier-switch', role: 'group', 'aria-label': '动画与讲解深度切换' }, [
        el('button', {
          type: 'button',
          class: !isPro ? 'on' : '',
          text: '基础速览',
          onclick: () => {
            if (tier !== 'basic') {
              const was = player.isPlaying();
              tier = 'basic';
              loadCurrentScene(was);
            }
          },
        }),
        el('button', {
          type: 'button',
          class: isPro ? 'on pro-btn' : '',
          text: '✨ 高二深度精装',
          onclick: () => {
            if (tier !== 'pro') {
              const was = player.isPlaying();
              tier = 'pro';
              loadCurrentScene(was);
            }
          },
        }),
      ])
      : el('span', { class: 'ca-pill', text: `第 ${sceneIdx + 1} / ${u.scenes.length} 幕 · 基础版` });

    questBox = PRO_CHALLENGES[u.id] ? el('div', { class: 'ca-quest' }) : null;
    if (questBox) renderQuestBox();

    const voiceLabel = isPro || u.id === 'battery'
      ? '高二深度 · Yunyang 专业沉稳播音'
      : '基础速览 · Xiaoxiao 柔和女声';

    stageHost.replaceChildren(
      el('div', { class: 'ca-stage-head' }, [
        el('div', {}, [
          el('h3', { text: `${u.icon} ${u.title}` }),
          el('div', {
            class: 'ca-stage-sub',
            text: `${u.stage} · ${clip ? voiceLabel : '字幕播讲'} · 可拖动进度条或点任意句子跳转`,
          }),
        ]),
        tierControl,
      ]),
      el('div', { class: 'ca-canvas-box' }, [canvasEl]),
      el('div', { class: 'ca-scrub-row' }, [
        el('span', { text: `第 ${sceneIdx + 1}/5 幕` }),
        scrubInput,
        timeLabel,
      ]),
      el('div', { class: 'ca-subtitle' }, [
        el('div', { class: 'sc-ttl' }, [
          el('span', { text: tx.title }),
          el('span', { text: isPro ? '✨ 高二选必一深度精装' : '基础速览模式' }),
        ]),
        el('div', { text: tx.caption }),
        el('div', { class: 'ca-cues' }, [el('span', { text: '🎙️ ' }), ...cueNodes]),
      ]),
      el('div', { class: 'ca-controls' }, [
        el('button', {
          type: 'button',
          class: 'primary',
          text: playing ? '⏸ 暂停讲解' : (cur > 0.5 ? '▶ 继续播放' : '▶ 播放柔和配音'),
          onclick: () => {
            if (player.isPlaying()) {
              clearAutoNext();
              player.pause();
            } else {
              if (chimeOn && cur < 0.2) playSoftChime(620);
              player.play();
            }
            renderStage();
          },
        }),
        el('button', {
          type: 'button',
          text: '⏮ 上一幕',
          disabled: sceneIdx === 0,
          onclick: () => {
            const was = player.isPlaying();
            sceneIdx = Math.max(0, sceneIdx - 1);
            loadCurrentScene(was);
          },
        }),
        el('button', {
          type: 'button',
          text: '⏭ 下一幕',
          disabled: sceneIdx >= u.scenes.length - 1,
          onclick: () => {
            const was = player.isPlaying();
            sceneIdx = Math.min(u.scenes.length - 1, sceneIdx + 1);
            loadCurrentScene(was);
          },
        }),
        el('button', {
          type: 'button',
          class: !player.isMuted() ? 'on' : '',
          text: !player.isMuted() ? '🔊 配音：开' : '🔇 静音字幕',
          onclick: () => {
            player.setMuted(!player.isMuted());
            renderStage();
          },
        }),
        el('button', {
          type: 'button',
          text: `⚡ ${player.getRate()}×`,
          onclick: () => {
            const r = player.getRate();
            player.setRate(r === 1.0 ? 1.25 : r === 1.25 ? 0.85 : 1.0);
            renderStage();
          },
        }),
        el('button', {
          type: 'button',
          class: chimeOn ? 'on' : '',
          text: chimeOn ? '🔔 轻音效' : '🔕 静音效',
          onclick: () => { chimeOn = !chimeOn; renderStage(); },
        }),
      ]),
      el('div', { class: 'ca-steps' }, u.scenes.map((s, i) => el('button', {
        type: 'button',
        class: `ca-step${i === sceneIdx ? ' active' : i < sceneIdx ? ' done' : ''}`,
        text: `${i + 1}. ${s.title.replace(/^第 \d+ 幕 · /, '')}`,
        onclick: () => {
          const was = player.isPlaying();
          sceneIdx = i;
          loadCurrentScene(was);
        },
      }))),
      el('div', { class: 'ca-slider' }, [
        el('label', { text: `🎛️ 互动调参 · ${u.slider.label}` }),
        rangeInput,
        valSpan,
      ]),
      questBox,
    );
  }

  function renderMindmap() {
    const u = currentUnit();
    mindHost.replaceChildren(
      el('h4', { text: `🧠 思维导读总结：${u.title}` }),
      el('div', { class: 'ca-mind', html: buildMindmapSvg(u.mindmap) }),
      el('div', { class: 'ca-grid2' }, [
        el('div', { class: 'ca-box formula' }, [
          el('b', { text: '📌 核心公式与口诀' }),
          el('ul', {}, u.formulas.map((f) => el('li', { text: f }))),
        ]),
        el('div', { class: 'ca-box pitfall' }, [
          el('b', { text: '⚠️ 考场高频避坑' }),
          el('ul', {}, u.pitfalls.map((p) => el('li', { text: p }))),
        ]),
      ]),
    );
  }

  function renderResources() {
    const u = currentUnit();
    const kindLabels = {
      video: '🎬 3–5分视频',
      sim: '🧪 PhET 仿真',
      platform: '🏛️ 智慧平台',
      internal: '🚀 站内联动',
    };
    const list = el('div', { class: 'ca-res-list' }, u.resources.map((r) => {
      if (r.route) {
        return el('button', {
          type: 'button',
          class: 'ca-res',
          style: 'text-align:left;width:100%',
          onclick: () => navigate(r.route),
        }, [
          el('span', { class: `ca-res-badge ${r.kind}`, text: kindLabels[r.kind] || '资源' }),
          el('div', { style: 'min-width:0' }, [
            el('div', { class: 'ca-res-ttl', text: r.title }),
            el('div', { class: 'ca-res-desc', text: r.desc }),
          ]),
          el('span', { class: 'ca-res-go', text: '›' }),
        ]);
      }
      return el('a', {
        class: 'ca-res',
        href: r.url,
        target: '_blank',
        rel: 'noopener noreferrer',
      }, [
        el('span', { class: `ca-res-badge ${r.kind}`, text: kindLabels[r.kind] || '资源' }),
        el('div', { style: 'min-width:0' }, [
          el('div', { class: 'ca-res-ttl', text: r.title }),
          el('div', { class: 'ca-res-desc', text: r.desc }),
        ]),
        el('span', { class: 'ca-res-go', text: '↗' }),
      ]);
    }));

    resHost.replaceChildren(
      el('h4', { text: '🔗 精选动画视频、交互仿真与站内练习' }),
      list,
    );
  }

  function renderAll() {
    updateHeroStats();
    renderTabs();
    renderStage();
    renderMindmap();
    renderResources();
  }

  renderAll();
  view.innerHTML = '';
  view.appendChild(root);

  mountLabBonus(root, '.ca-tabs');

  // 异步加载柔和配音清单，加载后自动绑定当前幕 MP3（若用户还没点播放）
  loadAudioManifest().then((m) => {
    if (destroyed || !m) return;
    manifest = m;
    updateHeroStats();
    if (!player.isPlaying()) {
      loadCurrentScene(false);
    }
  });

  const loop = (now) => {
    if (destroyed) return;
    player.tick(now);
    if (canvasEl && canvasEl.isConnected) {
      const ctx = setupHiDpiCanvas(canvasEl, 740, 340);
      if (ctx) {
        const u = currentUnit();
        const sc = currentScene();
        const dur = Math.max(1, player.getDuration());
        const sceneP = Math.max(0, Math.min(1, player.getCurrentTime() / dur));
        if (useProNow()) drawProChemScene(ctx, u.id, sc.mode, sliderVal, now / 1000, sceneP);
        else drawBasicChemScene(ctx, u.id, sc.mode, sliderVal, now / 1000);
      }
    }
    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);

  return () => {
    destroyed = true;
    clearAutoNext();
    player.destroy();
    if (rafId) cancelAnimationFrame(rafId);
  };
}
