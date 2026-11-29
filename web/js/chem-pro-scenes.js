/* 化学进阶精装版动画引擎（第 1 期标杆：离子反应 + 氧化还原，共 10 幕精细机理）
 *
 * 视觉规范：
 *   - 逻辑坐标 740×340，配合 media-stage.js 2× HiDPI 渲染，手机屏同样锐利
 *   - CPK 标准化学配色 + 径向渐变 3D 球体 + 发光电子尾迹 + 真实 104.5° V 型水分子
 *   - 支持时间轴 progress (0..1) 声画卡点 + 实时滑块参数混合驱动
 */

import { FS, canvasHud } from './lab-canvas.js';

export const PRO_UNITS = new Set(['ionic', 'redox', 'battery']);

export const PRO_CHALLENGES = {
  ionic: {
    title: '高二微探究：观测 Ksp 沉淀析出与围观离子守恒',
    prompt: '把下方反应比例滑块调到 80% 以上，观察 Q > Ksp 时 BaSO₄ 晶格快速析出沉底，同时验证 Na⁺ 与 Cl⁻ 数量恒定不变。',
    check: (val) => val >= 80,
    successText: '🎉 达成！Q > Ksp 驱动 Ba²⁺ 与 SO₄²⁻ 析出沉淀，而 Na⁺、Cl⁻ 全程未参与反应！',
  },
  redox: {
    title: '高二微探究：捕捉电子跃迁瞬间的「离子半径重构」',
    prompt: '把下方电子转移进程滑块拉到 90% 以上，观察 Na(3s¹) 失电子脱壳收缩成 Na⁺、Cl(3p⁵) 得电子膨胀成 Cl⁻。',
    check: (val) => val >= 90,
    successText: '🎉 达成！电负性差驱动价电子不可逆迁移，伴随 Na⁺ 收缩与 Cl⁻ 膨胀！',
  },
  battery: {
    title: '高二电化学探究：切换满电与低电态，观察「摇椅式」Li⁺ 迁移',
    prompt: '拖动下方电池电量 SOC 滑块拉到 95% 以上，观察满电态石墨层间高度嵌锂，再切到第 5 幕看低温过充时锂枝晶逼近隔膜的预警。',
    check: (val) => val >= 95,
    successText: '🎉 达成！满电时石墨层间高度嵌锂（高化学势），充电过流则易在负极表面析出锂枝晶！',
  },
};

/* ---------- 高质感化学绘元 ---------- */

function drawSphere(ctx, x, y, r, light, mid, dark, label = '', opts = {}) {
  ctx.save();
  if (opts.alpha != null) ctx.globalAlpha = opts.alpha;
  if (opts.glow) {
    ctx.shadowColor = opts.glow;
    ctx.shadowBlur = opts.glowBlur || 16;
  }
  const g = ctx.createRadialGradient(x - r * 0.34, y - r * 0.34, r * 0.08, x, y, r);
  g.addColorStop(0, light);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, dark);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  if (label) {
    ctx.fillStyle = opts.textColor || '#ffffff';
    ctx.font = opts.font || (r >= 22 ? FS.label : FS.small);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y + 1);
  }
  ctx.restore();
}

/** 真实 104.5° V 型极性水分子（红色 O 带 δ-，两白 H 带 δ+） */
function drawWaterDipole(ctx, x, y, angle = 0, scale = 1, showDelta = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  const half = (52.25 * Math.PI) / 180; // 104.5° / 2
  const bond = 16;
  const h1x = Math.cos(half) * bond;
  const h1y = Math.sin(half) * bond;
  const h2x = Math.cos(-half) * bond;
  const h2y = Math.sin(-half) * bond;

  ctx.strokeStyle = 'rgba(226,232,240,0.8)';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(h1x, h1y);
  ctx.moveTo(0, 0); ctx.lineTo(h2x, h2y);
  ctx.stroke();

  drawSphere(ctx, 0, 0, 10, '#fca5a5', '#ef4444', '#991b1b');
  drawSphere(ctx, h1x, h1y, 6.2, '#ffffff', '#e2e8f0', '#94a3b8');
  drawSphere(ctx, h2x, h2y, 6.2, '#ffffff', '#e2e8f0', '#94a3b8');

  if (showDelta) {
    ctx.fillStyle = '#fecaca';
    ctx.font = '800 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('δ⁻', -14, 4);
    ctx.fillStyle = '#bae6fd';
    ctx.fillText('δ⁺', h1x + 12, h1y + 4);
  }
  ctx.restore();
}

function drawElectron(ctx, x, y, r = 8) {
  drawSphere(ctx, x, y, r, '#fef9c3', '#facc15', '#ca8a04', '', { glow: '#fde047', glowBlur: 18 });
  ctx.save();
  ctx.fillStyle = '#422006';
  ctx.font = '900 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('e⁻', x, y + 0.5);
  ctx.restore();
}

function drawBackdrop(ctx, accent = '#132e3c') {
  const W = 740;
  const H = 340;
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#0b1222');
  g.addColorStop(0.55, '#0f1c2e');
  g.addColorStop(1, accent);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // 柔和实验网格
  ctx.strokeStyle = 'rgba(148,163,184,0.065)';
  ctx.lineWidth = 1;
  for (let x = 36; x < W; x += 36) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 36; y < H; y += 36) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
}

function drawArrow(ctx, x1, y1, x2, y2, color = '#5eead4', width = 2.6) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - 10 * Math.cos(ang - 0.42), y2 - 10 * Math.sin(ang - 0.42));
  ctx.lineTo(x2 - 10 * Math.cos(ang + 0.42), y2 - 10 * Math.sin(ang + 0.42));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/* ========================================================================
 * 一、离子反应 · 进阶精装版（5 幕精细机理）
 * ======================================================================== */

function drawIonicPro(ctx, mode, sliderPct, t, sceneP) {
  drawBackdrop(ctx, '#0f2d38');
  const progress = Math.max(0, Math.min(1, sliderPct / 100 * 0.55 + sceneP * 0.45));

  if (mode === 'dissociate') {
    // 幕 1：真实 NaCl 晶格 + 104.5° V 型水分子偶极子逐个抱走 Na+ / Cl-
    const latticeX = 72;
    const latticeY = 178;
    const step = 36;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        const isNa = (r + c) % 2 === 0;
        const peelOrder = (3 - c) + r * 0.7;
        const peel = Math.max(0, Math.min(1, progress * 3.8 - peelOrder * 0.55));
        const bx = latticeX + c * step;
        const by = latticeY + r * step;
        const dx = bx + peel * (160 + c * 42 + Math.sin(t * 1.4 + r * 2 + c) * 14);
        const dy = by - peel * (42 + r * 22 - Math.cos(t * 1.3 + c) * 12);

        if (isNa) {
          drawSphere(ctx, dx, dy, 14, '#c4b5fd', '#7c3aed', '#4c1d95', 'Na⁺', { font: '800 13px sans-serif' });
        } else {
          drawSphere(ctx, dx, dy, 17, '#6ee7b7', '#10b981', '#065f46', 'Cl⁻', { font: '800 13px sans-serif' });
        }
        // 被拉入水中的离子周围环绕 V 型水分子水合壳
        if (peel > 0.35) {
          const shellAlpha = Math.min(1, (peel - 0.35) * 2.2);
          ctx.save();
          ctx.globalAlpha = shellAlpha;
          for (let w = 0; w < 3; w++) {
            const ang = (w / 3) * Math.PI * 2 + t * 0.55 + c;
            const wx = dx + Math.cos(ang) * 32;
            const wy = dy + Math.sin(ang) * 32;
            // Na+ 吸引水分子的 O 端（朝向圆心），Cl- 吸引 H 端（背向圆心）
            const orient = isNa ? ang + Math.PI : ang;
            drawWaterDipole(ctx, wx, wy, orient, 0.72, w === 0 && c === 3 && r === 0);
          }
          ctx.restore();
        }
      }
    }
    // 晶格标签与游离水分子示例
    drawWaterDipole(ctx, 590, 262, -0.4 + Math.sin(t) * 0.12, 1.25, true);
    ctx.fillStyle = '#bae6fd';
    ctx.font = FS.small;
    ctx.fillText('V 型极性水分子（104.5°）', 515, 312);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('NaCl 固体晶格', 68, 306);

    canvasHud(ctx, {
      x: 16, y: 12,
      lines: [
        { text: '水合电离：极性水分子拉开 NaCl 晶格', font: FS.hudSub, color: '#5eead4' },
        { text: 'O 端(δ⁻) 吸引 Na⁺ · H 端(δ⁺) 吸引 Cl⁻ · 无需通电', font: FS.small, color: '#e2e8f0' },
      ],
    });
    return;
  }

  if (mode === 'strength') {
    // 幕 2：强电解质 HCl（亮灯泡） vs 弱电解质 CH3COOH（暗灯泡）导电对比
    const panels = [
      { x: 28, title: '强电解质 HCl（几乎 100% 拆散）', strong: true, bulbCol: '#fde047', glow: 34 },
      { x: 388, title: '弱电解质 CH₃COOH（大多抱团不拆）', strong: false, bulbCol: '#f59e0b', glow: 8 },
    ];
    panels.forEach((p) => {
      // 烧杯
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(p.x + 20, 140); ctx.lineTo(p.x + 20, 306);
      ctx.lineTo(p.x + 304, 306); ctx.lineTo(p.x + 304, 140);
      ctx.stroke();
      ctx.fillStyle = p.strong ? 'rgba(56,189,248,0.16)' : 'rgba(251,191,36,0.11)';
      ctx.fillRect(p.x + 22, 162, 280, 142);

      // 电极棒与顶部发光灯泡
      ctx.fillStyle = '#64748b';
      ctx.fillRect(p.x + 64, 108, 12, 130);
      ctx.fillRect(p.x + 248, 108, 12, 130);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.x + 70, 108); ctx.lineTo(p.x + 70, 72); ctx.lineTo(p.x + 144, 72);
      ctx.moveTo(p.x + 254, 108); ctx.lineTo(p.x + 254, 72); ctx.lineTo(p.x + 180, 72);
      ctx.stroke();

      drawSphere(ctx, p.x + 162, 72, 18, '#ffffff', p.bulbCol, '#b45309', '', {
        glow: p.bulbCol, glowBlur: p.glow, alpha: p.strong ? 1 : 0.45,
      });
      if (p.strong) {
        // 强光射线
        ctx.strokeStyle = 'rgba(253,224,71,0.75)';
        ctx.lineWidth = 2;
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2 + t * 0.4;
          ctx.beginPath();
          ctx.moveTo(p.x + 162 + Math.cos(a) * 22, 72 + Math.sin(a) * 22);
          ctx.lineTo(p.x + 162 + Math.cos(a) * 30, 72 + Math.sin(a) * 30);
          ctx.stroke();
        }
      }

      // 溶液内部粒子
      if (p.strong) {
        for (let i = 0; i < 6; i++) {
          const hx = p.x + 92 + ((i * 34 + t * 28) % 140);
          const hy = 186 + (i % 3) * 36 + Math.sin(t * 2 + i) * 6;
          drawSphere(ctx, hx, hy, 10, '#fca5a5', '#ef4444', '#991b1b', 'H⁺', { font: '800 11px sans-serif' });
          const cx = p.x + 230 - ((i * 31 + t * 24) % 140);
          const cy = 198 + ((i + 1) % 3) * 32 + Math.cos(t * 2 + i) * 6;
          drawSphere(ctx, cx, cy, 13, '#6ee7b7', '#10b981', '#065f46', 'Cl⁻', { font: '800 11px sans-serif' });
        }
      } else {
        // 5 对未电离分子 + 仅 1 对电离离子
        for (let i = 0; i < 5; i++) {
          const mx = p.x + 94 + (i % 3) * 66 + Math.sin(t + i) * 8;
          const my = 188 + Math.floor(i / 3) * 58 + Math.cos(t + i) * 6;
          drawSphere(ctx, mx, my, 13, '#fde68a', '#f59e0b', '#92400e', 'Ac', { font: '800 11px sans-serif' });
          drawSphere(ctx, mx + 17, my - 4, 8, '#fca5a5', '#ef4444', '#991b1b', 'H', { font: '800 10px sans-serif' });
        }
        drawSphere(ctx, p.x + 128 + Math.sin(t * 2) * 14, 282, 9, '#fca5a5', '#ef4444', '#991b1b', 'H⁺', { font: '800 10px sans-serif' });
        drawSphere(ctx, p.x + 220 - Math.sin(t * 2) * 14, 282, 12, '#fde68a', '#f59e0b', '#92400e', 'Ac⁻', { font: '800 10px sans-serif' });
      }

      ctx.fillStyle = p.strong ? '#5eead4' : '#fde68a';
      ctx.font = FS.small;
      ctx.fillText(p.title, p.x + 20, 330);
    });

    canvasHud(ctx, {
      x: 370, y: 8, align: 'left',
      lines: [{ text: '写离子方程：强拆、弱不拆', font: FS.small, color: '#e2e8f0' }],
    });
    return;
  }

  if (mode === 'precipitate') {
    // 幕 3：Ba2+ + SO4 2- -> BaSO4↓ 菱形晶体闪光生成与重力沉底 + 围观离子淡化
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(56, 86); ctx.lineTo(56, 306); ctx.lineTo(464, 306); ctx.lineTo(464, 86);
    ctx.stroke();
    ctx.fillStyle = 'rgba(56,189,248,0.14)';
    ctx.fillRect(58, 114, 404, 190);

    // 围观离子（淡化半透明）
    for (let i = 0; i < 6; i++) {
      const x = 86 + ((i * 68 + Math.sin(t * 1.2 + i) * 34 + 340) % 340);
      const y = 136 + ((i * 33 + Math.cos(t * 1.1 + i) * 20 + 100) % 106);
      if (i % 2 === 0) drawSphere(ctx, x, y, 13, '#c4b5fd', '#7c3aed', '#4c1d95', 'Na⁺', { alpha: 0.45, font: '800 11px sans-serif' });
      else drawSphere(ctx, x, y, 14, '#6ee7b7', '#10b981', '#065f46', 'Cl⁻', { alpha: 0.45, font: '800 11px sans-serif' });
    }

    // 底部 BaSO4 白色菱形沉淀晶格堆叠
    const pptN = Math.round(progress * 12);
    for (let i = 0; i < pptN; i++) {
      const col = i % 6;
      const row = Math.floor(i / 6);
      const cx = 112 + col * 58 + (row % 2) * 22;
      const cy = 288 - row * 22;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#93c5fd';
      ctx.lineWidth = 1.6;
      ctx.shadowColor = '#bae6fd';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(0, -12); ctx.lineTo(18, 0); ctx.lineTo(0, 12); ctx.lineTo(-18, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 正在碰撞结合的一对 Ba2+ & SO4 2-（带闪光脉冲）
    const phase = (t * 0.6) % 1;
    const meet = Math.min(1, phase * 1.5);
    const bax = 160 + meet * 88;
    const sox = 360 - meet * 88;
    const my = 186 + Math.max(0, phase - 0.65) * 140;
    if (phase < 0.72) {
      drawSphere(ctx, bax, my, 17, '#93c5fd', '#2563eb', '#1e3a8a', 'Ba²⁺', { font: '800 12px sans-serif', glow: '#60a5fa' });
      drawSphere(ctx, sox, my, 19, '#fed7aa', '#f97316', '#9a3412', 'SO₄²⁻', { font: '800 11px sans-serif', glow: '#fb923c' });
    } else {
      const ringR = 14 + (phase - 0.72) * 120;
      ctx.strokeStyle = `rgba(253,224,71,${Math.max(0, 1 - (phase - 0.72) * 3.6)})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(260, my, ringR, 0, Math.PI * 2); ctx.stroke();
      drawSphere(ctx, 260, my, 15, '#ffffff', '#e0f2fe', '#94a3b8', 'BaSO₄', { font: '800 10px sans-serif', textColor: '#0f172a' });
    }

    canvasHud(ctx, {
      x: 724, y: 20, align: 'right',
      lines: [
        { text: 'Ba²⁺ + SO₄²⁻ = BaSO₄↓', font: FS.hudSub, color: '#fde047' },
        { text: `沉淀完成度 ${Math.round(progress * 100)}%（晶粒 ${pptN}）`, font: FS.label, color: '#5eead4' },
        { text: '半透明 Na⁺/Cl⁻ 为围观离子', font: FS.small, color: '#cbd5e1' },
        { text: '离子方程式只保留真反应者', font: FS.small, color: '#93c5fd' },
      ],
    });
    return;
  }

  if (mode === 'conditions') {
    // 幕 4：三大驱动条件三联槽（沉淀 / 气泡 / 生成水）
    const cols = [
      { x: 24, title: '① 生成沉淀', eq: 'Ag⁺+Cl⁻=AgCl↓', col: '#60a5fa' },
      { x: 262, title: '② 放出气体', eq: 'CO₃²⁻+2H⁺→CO₂↑', col: '#fbbf24' },
      { x: 500, title: '③ 生成弱电解质', eq: 'H⁺+OH⁻=H₂O', col: '#34d399' },
    ];
    cols.forEach((c, idx) => {
      ctx.fillStyle = 'rgba(15,23,42,0.72)';
      ctx.strokeStyle = c.col;
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(c.x, 76, 216, 242, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = c.col;
      ctx.font = FS.label;
      ctx.fillText(c.title, c.x + 14, 108);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = FS.small;
      ctx.fillText(c.eq, c.x + 14, 134);

      if (idx === 0) {
        for (let k = 0; k < 6; k++) {
          const drop = ((t * 45 + k * 24) % 100);
          drawSphere(ctx, c.x + 42 + k * 28, 174 + Math.min(92, drop), 9, '#fff', '#e2e8f0', '#94a3b8');
        }
        ctx.fillStyle = 'rgba(248,250,252,0.9)';
        ctx.fillRect(c.x + 22, 286, 172, 16);
      } else if (idx === 1) {
        for (let k = 0; k < 7; k++) {
          const rise = (t * 58 + k * 26) % 130;
          const bx = c.x + 44 + (k % 4) * 42 + Math.sin(t * 3 + k) * 6;
          const by = 294 - rise;
          ctx.beginPath(); ctx.arc(bx, by, 6 + (rise / 130) * 5, 0, Math.PI * 2);
          ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2; ctx.stroke();
        }
      } else {
        const merge = (Math.sin(t * 2.2) + 1) / 2;
        const hx = c.x + 56 + merge * 42;
        const ox = c.x + 160 - merge * 42;
        if (merge < 0.78) {
          drawSphere(ctx, hx, 224, 14, '#fca5a5', '#ef4444', '#991b1b', 'H⁺', { font: '800 12px sans-serif' });
          drawSphere(ctx, ox, 224, 17, '#93c5fd', '#3b82f6', '#1e3a8a', 'OH⁻', { font: '800 11px sans-serif' });
        } else {
          drawWaterDipole(ctx, c.x + 108, 224, Math.sin(t) * 0.2, 1.45, false);
          ctx.fillStyle = '#5eead4'; ctx.font = FS.small;
          ctx.textAlign = 'center';
          ctx.fillText('合成为稳定 H₂O!', c.x + 108, 276);
          ctx.textAlign = 'left';
        }
      }
    });

    canvasHud(ctx, {
      x: 16, y: 12,
      lines: [{ text: '复分解总方向：溶液自由离子浓度减小', font: FS.hudSub, color: '#5eead4' }],
    });
    return;
  }

  // 幕 5：离子方程式四道安检门动态扫描仪
  const gates = [
    { no: '①', name: '查反应事实', detail: 'Fe + 稀酸只生成 Fe²⁺，绝非 Fe³⁺' },
    { no: '②', name: '查强拆弱不拆', detail: 'H⁺ 拆，单质 Fe 与气体 H₂ 不拆' },
    { no: '③', name: '查原子守恒', detail: '左 1Fe、2H  =  右 1Fe、2H' },
    { no: '④', name: '查电荷守恒', detail: '左 2×(+1) = +2  =  右 +2' },
  ];
  const passed = Math.min(4, Math.floor((sceneP * 4.4) + 1));
  gates.forEach((g, i) => {
    const x = 22 + (i % 2) * 356;
    const y = 114 + Math.floor(i / 2) * 106;
    const ok = i < passed;
    ctx.fillStyle = ok ? 'rgba(16,185,129,0.16)' : 'rgba(30,41,59,0.75)';
    ctx.strokeStyle = ok ? '#34d399' : '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x, y, 338, 88, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ok ? '#6ee7b7' : '#94a3b8';
    ctx.font = FS.hudSub;
    ctx.fillText(`${g.no} ${g.name} ${ok ? '✓' : '…'}`, x + 16, y + 36);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = FS.small;
    ctx.fillText(g.detail, x + 16, y + 68);
  });

  canvasHud(ctx, {
    x: 16, y: 14,
    lines: [
      { text: '示范安检：Fe + 2H⁺ = Fe²⁺ + H₂↑', font: FS.hud, color: '#fde047' },
      { text: '考场写完离子方程，逐项扫过四道安检门稳拿满分', font: FS.small, color: '#bae6fd' },
    ],
  });
}

/* ========================================================================
 * 二、氧化还原 · 进阶精装版（5 幕精细机理）
 * ======================================================================== */

function drawRedoxPro(ctx, mode, sliderPct, t, sceneP) {
  drawBackdrop(ctx, '#231936');
  const p = Math.max(0, Math.min(1, sliderPct / 100 * 0.65 + sceneP * 0.35));

  if (mode === 'transfer') {
    // 幕 1：Na(2-8-1) + Cl(2-8-7) 真实壳层电子跃迁 + 半径实时缩放！
    const transferred = Math.max(0, Math.min(1, (p - 0.15) / 0.55));
    const bonded = Math.max(0, Math.min(1, (p - 0.72) / 0.28));

    const naX = 188 + bonded * 64;
    const clX = 552 - bonded * 64;
    const cy = 194;

    // Na 壳层（转移后第 3 层渐隐，半径收缩！）
    const naScale = 1 - bonded * 0.22;
    drawSphere(ctx, naX, cy, 24 * naScale, '#ddd6fe', '#8b5cf6', '#4c1d95', bonded > 0.5 ? 'Na⁺' : '+11', { font: '800 14px sans-serif' });
    [44, 72].forEach((r, idx) => {
      const rr = r * naScale;
      ctx.beginPath(); ctx.arc(naX, cy, rr, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(196,181,253,0.45)'; ctx.lineWidth = 1.6; ctx.stroke();
      const cnt = idx === 0 ? 2 : 8;
      for (let i = 0; i < cnt; i++) {
        const a = (i / cnt) * Math.PI * 2 + t * (1.1 - idx * 0.3);
        drawSphere(ctx, naX + Math.cos(a) * rr, cy + Math.sin(a) * rr, 4.5, '#fff', '#a78bfa', '#5b21b6');
      }
    });
    // Na 第 3 层（失电子后消失）
    if (transferred < 0.92) {
      ctx.save();
      ctx.globalAlpha = 1 - transferred;
      ctx.beginPath(); ctx.arc(naX, cy, 100, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(250,204,21,0.55)'; ctx.setLineDash([5, 5]); ctx.lineWidth = 1.6; ctx.stroke();
      ctx.restore();
    }

    // Cl 壳层（得电子后半径微胀！）
    const clScale = 1 + bonded * 0.12;
    drawSphere(ctx, clX, cy, 24 * clScale, '#86efac', '#16a34a', '#14532d', bonded > 0.5 ? 'Cl⁻' : '+17', { font: '800 14px sans-serif' });
    [42, 68, 94].forEach((r, idx) => {
      const rr = r * clScale;
      ctx.beginPath(); ctx.arc(clX, cy, rr, 0, Math.PI * 2);
      ctx.strokeStyle = idx === 2 ? 'rgba(74,222,128,0.65)' : 'rgba(134,239,172,0.35)';
      ctx.lineWidth = 1.6; ctx.stroke();
      const cnt = idx === 0 ? 2 : idx === 1 ? 8 : 7;
      for (let i = 0; i < cnt; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.4 + t * (0.9 - idx * 0.22);
        drawSphere(ctx, clX + Math.cos(a) * rr, cy + Math.sin(a) * rr, 4.5, '#fff', '#4ade80', '#166534');
      }
    });

    // 目标空位与飞跃中的发光电子（带 6 节彗尾）
    const sx = naX + 100;
    const sy = cy;
    const tx = clX - 94 * clScale;
    const ty = cy;
    ctx.strokeStyle = 'rgba(250,204,21,0.45)';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(370, 56, tx, ty);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let k = 5; k >= 0; k--) {
      const tp = Math.max(0, transferred - k * 0.035);
      const ex = (1 - tp) * (1 - tp) * sx + 2 * (1 - tp) * tp * 370 + tp * tp * tx;
      const ey = (1 - tp) * (1 - tp) * sy + 2 * (1 - tp) * tp * 56 + tp * tp * ty;
      if (k === 0) drawElectron(ctx, ex, ey, 9.5);
      else {
        ctx.save();
        ctx.globalAlpha = (6 - k) * 0.1;
        drawSphere(ctx, ex, ey, 6 - k * 0.6, '#fef9c3', '#facc15', '#ca8a04');
        ctx.restore();
      }
    }

    if (bonded > 0.45) {
      ctx.fillStyle = '#fde047';
      ctx.font = FS.label;
      ctx.textAlign = 'center';
      ctx.fillText('⚡ 静电引力锁成离子键 NaCl（Na⁺ 收缩 · Cl⁻ 膨胀）', 370, 326);
      ctx.textAlign = 'left';
    }

    canvasHud(ctx, {
      x: 16, y: 12,
      lines: [
        { text: '电子跃迁：Na(2-8-1) → Na⁺(2-8) + e⁻  |  Cl(2-8-7) + e⁻ → Cl⁻(2-8-8)', font: FS.small, color: '#fde047' },
      ],
    });
    return;
  }

  if (mode === 'axis') {
    // 幕 2：互动化合价数轴（升失氧 vs 降得还）
    const y = 198;
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(48, y); ctx.lineTo(692, y); ctx.stroke();
    drawArrow(ctx, 680, y, 704, y, '#cbd5e1', 3);

    const vals = [-2, -1, 0, 1, 2, 3, 4, 5, 6, 7];
    vals.forEach((v, i) => {
      const x = 76 + i * 64;
      ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.lineTo(x, y + 10); ctx.stroke();
      ctx.fillStyle = v === 0 ? '#fde047' : '#cbd5e1';
      ctx.font = FS.label;
      ctx.textAlign = 'center';
      ctx.fillText(v > 0 ? `+${v}` : String(v), x, y + 36);
    });
    ctx.textAlign = 'left';

    // 上弧：升 · 失 · 氧（0 -> +2，例如 Cu -> Cu2+）
    const x0 = 76 + 2 * 64;
    const x2 = 76 + 4 * 64;
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x0, y - 14);
    ctx.quadraticCurveTo((x0 + x2) / 2, 82, x2, y - 14);
    ctx.stroke();
    const oxP = (t * 0.45) % 1;
    const oxX = (1 - oxP) * (1 - oxP) * x0 + 2 * (1 - oxP) * oxP * ((x0 + x2) / 2) + oxP * oxP * x2;
    const oxY = (1 - oxP) * (1 - oxP) * (y - 14) + 2 * (1 - oxP) * oxP * 82 + oxP * oxP * (y - 14);
    drawSphere(ctx, oxX, oxY, 7, '#fed7aa', '#f97316', '#9a3412', '', { glow: '#fb923c' });
    ctx.fillStyle = '#fdba74';
    ctx.font = FS.label;
    ctx.fillText('右移：升 · 失 · 氧（作还原剂）', 90, 96);

    // 下弧：降 · 得 · 还（+5 -> +4，例如 N(+5) -> N(+4)）
    const x5 = 76 + 7 * 64;
    const x4 = 76 + 6 * 64;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x5, y + 48);
    ctx.quadraticCurveTo((x5 + x4) / 2, 316, x4, y + 48);
    ctx.stroke();
    ctx.fillStyle = '#7dd3fc';
    ctx.font = FS.label;
    ctx.fillText('左移：降 · 得 · 还（作氧化剂）', 392, 316);

    canvasHud(ctx, {
      x: 16, y: 12,
      lines: [{ text: '六字真言数轴法：向右升价失电子，向左降价得电子', font: FS.hudSub, color: '#5eead4' }],
    });
    return;
  }

  if (mode === 'bridge') {
    // 幕 3：双线桥动态流动画 + 电子守恒天平
    ctx.fillStyle = '#f8fafc';
    ctx.font = '900 26px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText('Cu  +  4HNO₃(浓)  =  Cu(NO₃)₂  +  2NO₂↑  +  2H₂O', 36, 194);

    // 标价态
    ctx.font = FS.small;
    ctx.fillStyle = '#fdba74'; ctx.fillText('0', 46, 162); ctx.fillText('+2', 326, 162);
    ctx.fillStyle = '#7dd3fc'; ctx.fillText('+5', 178, 224); ctx.fillText('+4', 494, 224);

    // 上桥：Cu 0 -> +2
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(52, 146); ctx.lineTo(52, 92); ctx.lineTo(336, 92); ctx.lineTo(336, 142);
    ctx.stroke();
    drawArrow(ctx, 336, 128, 336, 146, '#fb923c', 3);
    ctx.fillStyle = '#fed7aa'; ctx.font = FS.label;
    ctx.fillText('失去 1×2e⁻（被氧化）', 102, 82);

    // 电子沿上桥流动
    const bp = (t * 0.5) % 1;
    drawElectron(ctx, 52 + bp * (336 - 52), 92, 8);

    // 下桥：N +5 -> +4
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(188, 234); ctx.lineTo(188, 286); ctx.lineTo(504, 286); ctx.lineTo(504, 236);
    ctx.stroke();
    drawArrow(ctx, 504, 250, 504, 232, '#38bdf8', 3);
    ctx.fillStyle = '#bae6fd'; ctx.font = FS.label;
    ctx.fillText('得到 2×1e⁻（被还原）', 250, 316);
    drawElectron(ctx, 188 + bp * (504 - 188), 286, 8);

    canvasHud(ctx, {
      x: 724, y: 12, align: 'right',
      lines: [
        { text: '电子守恒天平：失 2e⁻ = 得 2e⁻ ✓', font: FS.label, color: '#6ee7b7' },
      ],
    });
    return;
  }

  if (mode === 'strength') {
    // 幕 4：竞争反应「强者优先」——Cl2 先氧化 I-，耗尽后再氧化 Fe2+
    const phaseI = Math.min(1, p * 2);
    const phaseFe = Math.max(0, (p - 0.5) * 2);

    // 左侧 I- (强还原剂) 变紫红 I2
    for (let i = 0; i < 4; i++) {
      const done = i < Math.round(phaseI * 4);
      const x = 110 + (i % 2) * 86;
      const y = 148 + Math.floor(i / 2) * 86;
      if (done) drawSphere(ctx, x, y, 22, '#e879f9', '#a21caf', '#581c87', 'I₂', { glow: '#d946ef' });
      else drawSphere(ctx, x, y, 20, '#ddd6fe', '#7c3aed', '#4c1d95', 'I⁻');
    }
    ctx.fillStyle = '#f0abfc'; ctx.font = FS.label;
    ctx.fillText('① 先反应：I⁻（还原性更强）', 58, 304);

    // 右侧 Fe2+ (较弱还原剂) 等 I- 耗尽后才变棕黄 Fe3+
    for (let i = 0; i < 4; i++) {
      const done = i < Math.round(phaseFe * 4);
      const x = 496 + (i % 2) * 86;
      const y = 148 + Math.floor(i / 2) * 86;
      if (done) drawSphere(ctx, x, y, 22, '#fde68a', '#d97706', '#78350f', 'Fe³⁺', { glow: '#f59e0b' });
      else drawSphere(ctx, x, y, 20, '#bbf7d0', '#22c55e', '#14532d', 'Fe²⁺');
    }
    ctx.fillStyle = phaseFe > 0 ? '#fde047' : '#86efac'; ctx.font = FS.label;
    ctx.fillText(phaseFe > 0 ? '② 后反应：Fe²⁺ → Fe³⁺' : '② 等待中：Fe²⁺ 暂不动', 462, 304);

    // 中央 Cl2 进攻流
    const targetX = p < 0.5 ? 210 : 476;
    drawSphere(ctx, 354, 190, 26, '#bef264', '#65a30d', '#365314', 'Cl₂', { glow: '#84cc16' });
    drawArrow(ctx, 354 + (p < 0.5 ? -32 : 32), 190, targetX, 190, '#a3e635', 3.5);

    canvasHud(ctx, {
      x: 16, y: 12,
      lines: [
        { text: '强者优先规律：还原性 I⁻ > Fe²⁺，Cl₂ 必须先扫完 I⁻ 再动 Fe²⁺', font: FS.small, color: '#fde047' },
      ],
    });
    return;
  }

  // 幕 5：同种元素归中「只靠拢不交叉」
  const y = 210;
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(56, y); ctx.lineTo(440, y); ctx.stroke();
  const sVals = [{ v: '-2 (H₂S)', x: 86 }, { v: '0 (S↓)', x: 186 }, { v: '+4 (SO₂)', x: 296 }, { v: '+6 (H₂SO₄)', x: 404 }];
  sVals.forEach((sv) => {
    drawSphere(ctx, sv.x, y, 8, '#fff', '#38bdf8', '#0369a1');
    ctx.fillStyle = '#e2e8f0'; ctx.font = FS.small; ctx.textAlign = 'center';
    ctx.fillText(sv.v, sv.x, y + 32);
  });
  ctx.textAlign = 'left';
  // 正确：只靠拢（-2 -> 0, +6 -> +4）
  ctx.strokeStyle = '#34d399'; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.moveTo(86, y - 14); ctx.quadraticCurveTo(136, 114, 186, y - 14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(404, y - 14); ctx.quadraticCurveTo(350, 114, 296, y - 14); ctx.stroke();
  ctx.fillStyle = '#6ee7b7'; ctx.font = FS.label;
  ctx.fillText('✓ 正确：只靠拢，不交叉', 120, 112);

  // 右侧错误警示框
  ctx.fillStyle = 'rgba(239,68,68,0.14)';
  ctx.strokeStyle = '#f87171';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.roundRect(472, 102, 244, 186, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fca5a5'; ctx.font = FS.hudSub;
  ctx.fillText('✗ 禁止交叉穿过', 494, 138);
  ctx.fillStyle = '#e2e8f0'; ctx.font = FS.small;
  ctx.fillText('H₂S(-2) 不可越过 0 升到 +4', 494, 180);
  ctx.fillText('浓 H₂SO₄(+6) 不可越过 +4 降到 0', 494, 214);
  ctx.fillStyle = '#fde047';
  ctx.fillText('相邻价态（如 0 与 +4）不反应', 494, 256);

  canvasHud(ctx, {
    x: 16, y: 12,
    lines: [{ text: '同元素价态归中铁律：只靠拢、不交叉', font: FS.hudSub, color: '#5eead4' }],
  });
}

/* ========================================================================
 * 三、手机与电动汽车 · 锂离子电池原理（高二选必一电化学 5 幕精装）
 * ======================================================================== */

function drawBatteryCellBase(ctx, soc, t, opts = {}) {
  const { flowDir = 0, labelTop = '外电路（手机芯片 / 电动车电机）', chargeMode = false } = opts;
  // 顶部外电路导线
  ctx.strokeStyle = chargeMode ? '#38bdf8' : '#fbbf24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(136, 114); ctx.lineTo(136, 56); ctx.lineTo(604, 56); ctx.lineTo(604, 114);
  ctx.stroke();

  // 中央外电路负载/电源模块
  ctx.fillStyle = chargeMode ? '#1e3a8a' : '#1e293b';
  ctx.strokeStyle = chargeMode ? '#60a5fa' : '#facc15';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(246, 36, 248, 38, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = chargeMode ? '#bae6fd' : '#fde047';
  ctx.font = FS.label;
  ctx.textAlign = 'center';
  ctx.fillText(labelTop, 370, 61);
  ctx.textAlign = 'left';

  // 外电路流动电子（flowDir: +1 放电左→右，-1 充电右→左）
  if (flowDir !== 0) {
    for (let i = 0; i < 4; i++) {
      const f = ((t * 0.35 + i * 0.25) % 1);
      const ex = flowDir > 0 ? (156 + f * 428) : (584 - f * 428);
      if (ex < 240 || ex > 500) drawElectron(ctx, ex, 56, 7.5);
    }
  }

  // 左侧：层状石墨负极 Li_xC6
  ctx.fillStyle = 'rgba(30,41,59,0.92)';
  ctx.strokeStyle = '#60a5fa';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(36, 114, 212, 198, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#93c5fd';
  ctx.font = FS.label;
  ctx.fillText(chargeMode ? '阴极（石墨 LiₓC₆）' : '负极（石墨 LiₓC₆）', 48, 140);
  // 石墨碳层片
  for (let row = 0; row < 4; row++) {
    const gy = 166 + row * 34;
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(52, gy); ctx.lineTo(232, gy); ctx.stroke();
  }
  // 按 SOC 在石墨层间绘出已嵌入的 Li+
  const leftLi = Math.round((soc / 100) * 9);
  for (let i = 0; i < leftLi; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    drawSphere(ctx, 82 + col * 58, 183 + row * 34, 9.5, '#99f6e4', '#14b8a6', '#115e59', 'Li⁺', { font: '800 9px sans-serif', glow: '#2dd4bf', glowBlur: 8 });
  }

  // 中央：微孔聚烯烃隔膜（PP/PE）
  ctx.fillStyle = 'rgba(51,65,85,0.65)';
  ctx.strokeStyle = '#94a3b8';
  ctx.setLineDash([6, 5]);
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(352, 114, 36, 198, 8); ctx.fill(); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = FS.small;
  ctx.textAlign = 'center';
  ctx.fillText('微', 370, 178);
  ctx.fillText('孔', 370, 204);
  ctx.fillText('隔', 370, 230);
  ctx.fillText('膜', 370, 256);
  ctx.textAlign = 'left';

  // 右侧：层状过渡金属氧化物正极
  ctx.fillStyle = 'rgba(30,41,59,0.92)';
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(492, 114, 212, 198, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fde68a';
  ctx.font = FS.label;
  ctx.fillText(chargeMode ? '阳极（Li₁₋ₓMO₂）' : '正极（Li₁₋ₓMO₂）', 504, 140);
  for (let row = 0; row < 4; row++) {
    const gy = 166 + row * 34;
    ctx.fillStyle = 'rgba(217,119,6,0.45)';
    ctx.fillRect(508, gy - 4, 180, 8);
  }
  const rightLi = Math.max(0, 9 - leftLi);
  for (let i = 0; i < rightLi; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    drawSphere(ctx, 538 + col * 58, 183 + row * 34, 9.5, '#99f6e4', '#14b8a6', '#115e59', 'Li⁺', { font: '800 9px sans-serif', glow: '#2dd4bf', glowBlur: 8 });
  }

  // 内电路穿越隔膜的 Li+
  if (flowDir !== 0) {
    for (let i = 0; i < 3; i++) {
      const f = ((t * 0.42 + i * 0.33) % 1);
      const lx = flowDir > 0 ? (260 + f * 220) : (480 - f * 220);
      const ly = 166 + i * 48 + Math.sin(t * 2.5 + i) * 5;
      drawSphere(ctx, lx, ly, 11, '#ccfbf1', '#0d9488', '#134e4a', 'Li⁺', { font: '800 10px sans-serif', glow: '#5eead4' });
    }
  }
}

function drawBatteryPro(ctx, mode, soc, t, sceneP) {
  drawBackdrop(ctx, '#0f2836');

  if (mode === 'structure') {
    drawBatteryCellBase(ctx, soc, t, { flowDir: 0, labelTop: '非水有机电解液 LiPF₆ · 通 Li⁺ 阻 e⁻' });
    ctx.fillStyle = '#fde047';
    ctx.font = FS.small;
    ctx.textAlign = 'center';
    ctx.fillText('⚠️ 严禁使用水溶液：2Li + 2H₂O = 2LiOH + H₂↑（鼓包爆炸）', 370, 332);
    ctx.textAlign = 'left';
    return;
  }

  if (mode === 'discharge') {
    const dynSoc = Math.max(5, Math.min(100, Math.round(soc * (1 - sceneP * 0.25))));
    drawBatteryCellBase(ctx, dynSoc, t, { flowDir: 1, labelTop: '⚡ 放电（原电池）→ 驱动芯片/电机', chargeMode: false });
    ctx.fillStyle = '#fdba74';
    ctx.font = FS.small;
    ctx.fillText('负极氧化：LiₓC₆ − xe⁻ = C₆ + xLi⁺', 36, 332);
    ctx.fillStyle = '#6ee7b7';
    ctx.fillText('正极还原：Li₁₋ₓMO₂ + xLi⁺ + xe⁻ = LiMO₂', 376, 332);
    return;
  }

  if (mode === 'charge') {
    const dynSoc = Math.max(5, Math.min(100, Math.round(soc * 0.65 + sceneP * 35)));
    drawBatteryCellBase(ctx, dynSoc, t, { flowDir: -1, labelTop: '🔌 充电（电解池）负接负 · 正接正', chargeMode: true });
    ctx.fillStyle = '#7dd3fc';
    ctx.font = FS.small;
    ctx.fillText('阴极还原（嵌锂）：C₆ + xLi⁺ + xe⁻ = LiₓC₆', 36, 332);
    ctx.fillStyle = '#fde68a';
    ctx.fillText('阳极氧化（脱锂）：LiMO₂ − xe⁻ = Li₁₋ₓMO₂ + xLi⁺', 366, 332);
    return;
  }

  if (mode === 'materials') {
    // 幕 4：LFP（橄榄石强 P-O 键） vs NCM（二维层状高能量密度）对比
    ctx.fillStyle = 'rgba(15,118,110,0.18)';
    ctx.strokeStyle = '#2dd4bf';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(22, 82, 338, 240, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5eead4'; ctx.font = FS.hudSub;
    ctx.fillText('磷酸铁锂 LFP（LiFePO₄）', 40, 114);
    ctx.fillStyle = '#e2e8f0'; ctx.font = FS.small;
    ctx.fillText('橄榄石型骨架 · 强 P—O 共价键锁死氧', 40, 142);
    // 绘 PO4 四面体强键节点 + 一维通道
    for (let i = 0; i < 3; i++) {
      const px = 86 + i * 96;
      drawSphere(ctx, px, 198, 16, '#99f6e4', '#0d9488', '#115e59', 'PO₄', { font: '800 11px sans-serif', glow: '#2dd4bf' });
      drawSphere(ctx, px + 44, 198 + Math.sin(t * 2 + i) * 4, 9, '#fde68a', '#f59e0b', '#92400e', 'Li⁺', { font: '800 9px sans-serif' });
    }
    ctx.fillStyle = '#6ee7b7'; ctx.font = FS.small;
    ctx.fillText('• 热失控阈值 > 500 ℃，针刺安全极高', 40, 256);
    ctx.fillText('• 3.2 V · 3000+ 循环 · 冬季扩散较慢', 40, 286);

    ctx.fillStyle = 'rgba(37,99,235,0.18)';
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(380, 82, 338, 240, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#93c5fd'; ctx.font = FS.hudSub;
    ctx.fillText('三元锂 NCM（镍钴锰）', 398, 114);
    ctx.fillStyle = '#e2e8f0'; ctx.font = FS.small;
    ctx.fillText('二维层状通道 · 高电压 3.7 V 长续航', 398, 142);
    // 绘二维层状快通道
    for (let r = 0; r < 2; r++) {
      const ly = 182 + r * 38;
      ctx.fillStyle = 'rgba(96,165,250,0.45)';
      ctx.fillRect(402, ly, 290, 8);
      for (let k = 0; k < 4; k++) {
        const lx = 420 + ((k * 72 + t * 44) % 256);
        drawSphere(ctx, lx, ly + 22, 8.5, '#fde68a', '#facc15', '#a16207', 'Li⁺', { font: '800 9px sans-serif' });
      }
    }
    ctx.fillStyle = '#bae6fd'; ctx.font = FS.small;
    ctx.fillText('• Ni 提容量 · Co 稳结构 · Mn 降成本', 398, 256);
    ctx.fillStyle = '#fca5a5';
    ctx.fillText('• 低温强，但 ~200 ℃ 易释氧需严控温', 398, 286);

    canvasHud(ctx, {
      x: 16, y: 12,
      lines: [{ text: '结构决定性质：为什么车企分成 LFP（安全长寿）与三元锂（高续航）', font: FS.small, color: '#fde047' }],
    });
    return;
  }

  // 幕 5：低温过流快充 → 负极析锂生长「针状锂枝晶」逼近隔膜引发热失控预警
  const risk = Math.max(0.15, Math.min(1, (soc / 100) * 0.7 + sceneP * 0.3));
  // 左侧负极石墨 + SEI 膜
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#60a5fa';
  ctx.lineWidth = 2;
  ctx.fillRect(34, 96, 150, 212);
  ctx.strokeRect(34, 96, 150, 212);
  ctx.fillStyle = '#93c5fd'; ctx.font = FS.label;
  ctx.fillText('石墨负极', 58, 132);
  // SEI 保护膜
  ctx.fillStyle = 'rgba(45,212,191,0.55)';
  ctx.fillRect(184, 96, 12, 212);
  ctx.fillStyle = '#5eead4'; ctx.font = '800 13px sans-serif';
  ctx.fillText('SEI膜', 168, 326);

  // 中央隔膜
  ctx.fillStyle = 'rgba(148,163,184,0.35)';
  ctx.strokeStyle = risk > 0.8 ? '#ef4444' : '#cbd5e1';
  ctx.lineWidth = 2.4;
  ctx.fillRect(422, 96, 26, 212);
  ctx.strokeRect(422, 96, 26, 212);
  ctx.fillStyle = '#e2e8f0'; ctx.font = FS.small;
  ctx.fillText('隔膜', 416, 326);

  // 右侧正极
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#f59e0b';
  ctx.fillRect(576, 96, 130, 212);
  ctx.strokeRect(576, 96, 130, 212);
  ctx.fillStyle = '#fde68a'; ctx.font = FS.label;
  ctx.fillText('正极', 618, 132);

  // 从负极 SEI 表面向右刺出的树枝状银白「锂枝晶」
  const maxLen = risk * 234;
  const bases = [138, 198, 256];
  bases.forEach((by, idx) => {
    const len = maxLen * (idx === 1 ? 1.0 : 0.78);
    ctx.save();
    ctx.strokeStyle = risk > 0.8 ? '#fef08a' : '#e2e8f0';
    ctx.shadowColor = risk > 0.8 ? '#ef4444' : '#38bdf8';
    ctx.shadowBlur = risk > 0.8 ? 16 : 8;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(196, by);
    ctx.lineTo(196 + len * 0.45, by - 8);
    ctx.lineTo(196 + len * 0.75, by + 6);
    ctx.lineTo(196 + len, by);
    ctx.stroke();
    // 分叉细枝
    if (len > 90) {
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(196 + len * 0.45, by - 8); ctx.lineTo(196 + len * 0.65, by - 26);
      ctx.moveTo(196 + len * 0.7, by + 5); ctx.lineTo(196 + len * 0.88, by + 22);
      ctx.stroke();
    }
    ctx.restore();
  });

  // 若枝晶刺触隔膜，发出红色内短路热失控警报脉冲
  if (risk > 0.82) {
    const pulse = 18 + ((t * 48) % 34);
    ctx.strokeStyle = 'rgba(239,68,68,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(432, 198, pulse, 0, Math.PI * 2); ctx.stroke();
  }

  canvasHud(ctx, {
    x: 16, y: 12,
    lines: [
      {
        text: risk > 0.82 ? '🔥 警告：锂枝晶刺穿隔膜 → 内短路触发热失控！' : `低温快充析锂（Li⁺ + e⁻ = Li）· 枝晶生长 ${Math.round(risk * 100)}%`,
        font: FS.label,
        color: risk > 0.82 ? '#fca5a5' : '#fde047',
      },
      { text: '工业防线：冬季电池包先预热 + 未来不可燃固态电解质', font: FS.small, color: '#bae6fd' },
    ],
  });
}

export function drawProChemScene(ctx, unitId, mode, sliderVal, t, sceneP) {
  if (unitId === 'ionic') drawIonicPro(ctx, mode, sliderVal, t, sceneP);
  else if (unitId === 'redox') drawRedoxPro(ctx, mode, sliderVal, t, sceneP);
  else if (unitId === 'battery') drawBatteryPro(ctx, mode, sliderVal, t, sceneP);
}
