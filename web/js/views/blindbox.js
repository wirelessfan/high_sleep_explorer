/* 盲盒：独立盲盒券抽盒、收藏册、积分换券、实物兑换 */

import * as api from '../api.js';
import { el, toast, openSheet, rarityClass } from '../ui.js';

const RARITY_LABEL = { N: 'N', R: 'R', SR: 'SR', SSR: 'SSR', UR: 'UR' };
const RARITY_ORDER = ['N', 'R', 'SR', 'SSR', 'UR'];

function badge(text, cls = '') {
  return el('span', { class: `chip ${cls}`, style: 'font-size:10px;padding:2px 8px', text });
}

export async function renderBlindbox(view) {
  const data = await api.getBlindbox();
  const me = await api.fetchMe();

  const root = el('div', { class: 'stack' });

  root.appendChild(el('div', { class: 'topbar' }, [
    el('button', { class: 'back', text: '‹', onclick: () => { location.hash = '#/me'; } }),
    el('div', { style: 'flex:1' }, [
      el('h1', { text: '盲盒' }),
      el('div', { class: 'sub', text: '开出拉布布小伙伴 · 集齐可兑实物' }),
    ]),
  ]));

  /* 盲盒券与首页「卡包」是两套券，最上面先讲清楚，免得混着算 */
  root.appendChild(el('div', {
    style: 'font-size:11.5px;color:#a3928a;line-height:1.7;margin:-2px 2px 0',
    text: '这里的盲盒券只用于拉布布盲盒，和首页「卡包」分开计算，互不通用。',
  }));

  /* ---- 顶部：盲盒主体 + 开盒按钮 ---- */
  const boxImg = el('img', {
    src: '/assets/blindbox/box.svg', alt: '盲盒', class: 'bb-float',
    style: 'width:150px;display:block;margin:0 auto;transition:transform .18s',
  });

  const drawBtn = el('button', { class: 'btn full', style: 'margin-top:14px', text: `🎁 开一个盲盒（${data.costs.single} 张券）` });
  const tenBtn = el('button', {
    class: 'btn ghost full', style: 'margin-top:8px',
    text: `十连开（${data.costs.ten} 张券）`,
    disabled: data.tickets < data.costs.ten,
  });

  const heroPanel = el('section', { class: 'panel', style: 'padding:18px 15px;text-align:center' }, [
    el('div', { class: 'row-between', style: 'margin-bottom:10px' }, [
      el('div', { style: 'font-size:12px;color:#a3928a', text: `盲盒券 ${data.tickets} 张` }),
      el('div', { style: 'font-size:12px;color:#a3928a', text: `已解锁 ${data.unlocked} / ${data.total}` }),
    ]),
    el('div', { style: 'font-size:12px;color:#0f766e;margin-bottom:10px;line-height:1.7',
      text: `今日 ${data.daily.tickets} 张免费券已到账 · 每天北京时间 0 点更新` }),
    boxImg,
    el('div', { style: 'font-size:12px;color:#6b5b52;margin-top:10px;line-height:1.7',
      text: `距保底 SR 及以上还需 ${data.pity.sr_left} 次 · 距保底 SSR/UR 还需 ${data.pity.ssr_left} 次` }),
    drawBtn,
    tenBtn,
    el('div', { style: 'font-size:11px;color:#b6a498;margin-top:9px;line-height:1.6',
      text: `每开一次消耗 ${data.costs.single} 张盲盒券；重复角色返还盲盒券` }),
  ]);
  root.appendChild(heroPanel);
  if (me.is_guest) root.appendChild(el('div', { class: 'panel hint', text: '访客奖励仅供体验，不能赠送给正式账号或真实核销。' }));

  /* ---- 积分换券：按当日剩余张数与积分共同限制 ---- */
  const affordable = Math.floor(me.points / data.exchange.points);
  const maxExchange = Math.min(data.exchange.remaining_today, affordable);
  const exchangeCount = el('select', { 'aria-label': '兑换盲盒券张数', style: 'padding:9px;border:1px solid #eaddc9;border-radius:9px' },
    Array.from({ length: Math.max(1, maxExchange) }, (_, i) => el('option', { value: String(i + 1), text: `${i + 1} 张 · ${(i + 1) * data.exchange.points} 积分` })));
  exchangeCount.disabled = maxExchange < 1;
  const exchangeBtn = el('button', { class: 'btn sm', text: '确认兑换', disabled: maxExchange < 1, onclick: doExchange });
  root.appendChild(el('section', { class: 'panel', style: 'padding:14px' }, [
    el('div', { style: 'font-size:13px;font-weight:800', text: '积分换盲盒券' }),
    el('div', { class: 'hint', style: 'margin-top:6px;line-height:1.7', text: `${data.exchange.points} 积分 = 1 张，每天最多 ${data.exchange.daily_limit} 张；今日已兑 ${data.exchange.used_today} 张，还可兑 ${data.exchange.remaining_today} 张。当前 ${me.points} 积分。` }),
    el('div', { class: 'row', style: 'gap:8px;margin-top:10px;flex-wrap:wrap' }, [exchangeCount, exchangeBtn]),
    maxExchange < 1 ? el('div', { class: 'hint', style: 'margin-top:8px', text: data.exchange.remaining_today < 1 ? '今天的兑换额度已用完，明天再来。' : '积分不足，做题积累积分后即可兑换。' }) : null,
  ]));

  /* ---- ♻️ 角色回炉计划 ---- */
  const recycleCfg = data.recycle;
  if (recycleCfg?.tiers) {
    const RECYCLE_RARITIES = ['N', 'R', 'SR', 'SSR'].filter((r) => recycleCfg.tiers[r]);
    const recycleCost = Number(recycleCfg.cost || 5);
    const recycleMaxBatch = Number(recycleCfg.max_boxes || 10);

    const recycleStats = Object.fromEntries(RECYCLE_RARITIES.map((r) => {
      const chars = data.gallery
        .filter((c) => c.rarity === r && c.count > 0)
        .sort((a, b) => b.count - a.count || a.id.localeCompare(b.id));
      const totalCopies = chars.reduce((sum, c) => sum + c.count, 0);
      const maxBoxes = Math.floor(totalCopies / recycleCost);
      return [r, { chars, totalCopies, maxBoxes }];
    }));

    let activeRecycleRarity = RECYCLE_RARITIES[0] || 'N';
    let bestBoxes = 0;
    RECYCLE_RARITIES.forEach((r) => {
      const b = recycleStats[r].maxBoxes;
      if (b > bestBoxes) {
        bestBoxes = b;
        activeRecycleRarity = r;
      }
    });

    const recycleTabs = el('div', { class: 'bb-recycle-tabs' });
    const recycleBody = el('div', { class: 'bb-recycle-body' });
    let recycling = false;

    function renderRecycleBody() {
      recycleBody.innerHTML = '';
      const tier = recycleCfg.tiers[activeRecycleRarity];
      const stat = recycleStats[activeRecycleRarity];
      const poolText = RARITY_ORDER
        .filter((k) => tier.pool?.[k] !== undefined)
        .map((k) => `${k} ${tier.pool[k]}%`)
        .join(' · ');

      recycleBody.appendChild(el('div', { class: 'bb-recycle-meta' }, [
        el('div', { class: 'bb-recycle-rule', text: `${recycleCost} 个 ${activeRecycleRarity} 级副本 → 1 个${tier.name}` }),
        el('div', { class: 'bb-recycle-rates', text: `可抽：${poolText}` }),
      ]));

      const singleChars = stat.chars.filter((c) => c.count >= recycleCost);
      const sourceSelect = el('select', {
        class: 'bb-recycle-select',
        'aria-label': '选择回炉角色来源',
      }, [
        el('option', {
          value: '',
          text: `同稀有度混合回炉（共 ${stat.totalCopies} 个副本 · 最多换 ${stat.maxBoxes} 盒）`,
        }),
        ...singleChars.map((c) => el('option', {
          value: c.id,
          text: `${c.name} ×${c.count} · 最多换 ${Math.floor(c.count / recycleCost)} 盒`,
        })),
      ]);

      const boxSelect = el('select', {
        class: 'bb-recycle-select bb-recycle-boxes',
        'aria-label': '选择回炉盒数',
      });
      const recycleBtn = el('button', {
        type: 'button',
        class: 'btn sm',
        text: '♻️ 回炉并开盒',
      });
      const shortageHint = el('div', {
        class: 'hint',
        style: 'margin-top:6px',
      });

      function syncBoxes() {
        const pickedId = sourceSelect.value;
        const picked = pickedId ? stat.chars.find((c) => c.id === pickedId) : null;
        const availCopies = picked ? picked.count : stat.totalCopies;
        const availBoxes = Math.min(recycleMaxBatch, Math.floor(availCopies / recycleCost));

        boxSelect.innerHTML = '';
        if (availBoxes >= 1) {
          for (let i = 1; i <= availBoxes; i += 1) {
            boxSelect.appendChild(el('option', {
              value: String(i),
              text: `${i} 盒 · 消耗 ${i * recycleCost} 个`,
            }));
          }
          boxSelect.disabled = false;
          recycleBtn.disabled = false;
          shortageHint.hidden = true;
        } else {
          boxSelect.appendChild(el('option', {
            value: '0',
            text: `不足 ${recycleCost} 个副本（当前 ${availCopies} 个）`,
          }));
          boxSelect.disabled = true;
          recycleBtn.disabled = true;
          shortageHint.hidden = false;
          shortageHint.textContent = `再攒 ${Math.max(1, recycleCost - availCopies)} 个同稀有度副本就能回炉 1 盒`;
        }
      }

      sourceSelect.addEventListener('change', syncBoxes);
      recycleBtn.addEventListener('click', async () => {
        if (recycling) return;
        const boxes = Number(boxSelect.value);
        if (!boxes || boxes < 1) return;
        const characterId = sourceSelect.value || null;
        recycling = true;
        recycleBtn.disabled = true;
        recycleBtn.textContent = '回炉开盒中…';
        sourceSelect.disabled = true;
        boxSelect.disabled = true;
        try {
          const res = await api.recycleBlindbox(
            activeRecycleRarity,
            boxes,
            `${Date.now()}-${activeRecycleRarity}-${boxes}`,
            characterId,
          );
          showDrawResult(res, () => renderBlindbox(view));
        } catch (err) {
          toast(err.message || '回炉失败');
          recycling = false;
          recycleBtn.textContent = '♻️ 回炉并开盒';
          sourceSelect.disabled = false;
          syncBoxes();
        }
      });

      syncBoxes();
      recycleBody.appendChild(el('div', { class: 'bb-recycle-controls' }, [
        sourceSelect,
        el('div', { class: 'bb-recycle-row' }, [boxSelect, recycleBtn]),
      ]));
      recycleBody.appendChild(shortageHint);
      recycleBody.appendChild(el('div', {
        class: 'bb-recycle-note',
        text: '回炉扣除副本后，收藏册仍永久保留解锁状态；不消耗盲盒券，不重置常规保底。',
      }));
    }

    RECYCLE_RARITIES.forEach((r) => {
      const stat = recycleStats[r];
      const tabBtn = el('button', {
        type: 'button',
        class: `bb-recycle-tab${r === activeRecycleRarity ? ' active' : ''}${stat.maxBoxes > 0 ? ' has-stock' : ''}`,
        text: `${r} 回炉 · 可换 ${stat.maxBoxes} 盒`,
        onclick: () => {
          if (recycling) return;
          activeRecycleRarity = r;
          recycleTabs.querySelectorAll('.bb-recycle-tab').forEach((node, idx) => {
            node.classList.toggle('active', RECYCLE_RARITIES[idx] === activeRecycleRarity);
          });
          renderRecycleBody();
        },
      });
      recycleTabs.appendChild(tabBtn);
    });

    renderRecycleBody();
    root.appendChild(el('section', { class: 'panel bb-recycle-panel', style: 'padding:14px' }, [
      el('div', { style: 'font-size:13px;font-weight:800', text: '♻️ 角色回炉计划' }),
      recycleTabs,
      recycleBody,
    ]));
  }

  /* ---- 盲盒收藏册 ---- */
  root.appendChild(el('div', { class: 'section-head' }, [
    el('h3', { text: '盲盒收藏册' }),
    el('span', { class: 'hint', text: '开出过的角色永久留在收藏册里' }),
  ]));

  let activeSeries = 'all';
  const seriesOptions = [
    { key: 'all', label: '全部' },
    { key: 'limited', label: '明星与限量' },
    { key: 'classic', label: '经典系列' },
  ];
  const tabs = el('div', { class: 'bb-tabs' });
  const grid = el('div', { class: 'bb-grid' });

  function renderGrid() {
    grid.innerHTML = '';
    const items = data.gallery.filter((c) => {
      if (activeSeries === 'limited') return c.series === 'limited';
      if (activeSeries === 'classic') return c.series !== 'limited';
      return true;
    });
    items.forEach((c) => {
      const card = el('div', {
        class: `bb-card ${c.unlocked ? rarityClass(c.rarity) : 'locked'}`,
        onclick: () => showCharacter(c),
      });
      card.appendChild(el('img', {
        src: c.image,
        alt: c.unlocked ? c.name : (c.edition || '未解锁角色'),
        loading: 'lazy',
        style: c.unlocked ? '' : 'filter:grayscale(1) brightness(.72);opacity:.42',
      }));
      if (c.unlocked) {
        card.appendChild(el('div', { class: 'bb-nm', text: c.name }));
        if (c.edition) card.appendChild(el('div', { class: 'bb-edition', text: c.edition }));
        card.appendChild(el('div', { class: `bb-rar ${rarityClass(c.rarity)}`, text: RARITY_LABEL[c.rarity] || c.rarity }));
        if (c.count > 0) card.appendChild(el('div', { class: 'bb-cnt', text: `副本 ×${c.count}` }));
      } else {
        card.appendChild(el('div', { class: 'bb-nm', style: 'color:#94a3b8', text: c.edition || '未知款式' }));
        card.appendChild(el('div', { class: 'bb-rar', style: 'background:#f1f5f9;color:#94a3b8', text: '未解锁' }));
      }
      grid.appendChild(card);
    });
  }

  seriesOptions.forEach((tab) => {
    const btn = el('button', {
      type: 'button',
      class: `bb-tab${tab.key === activeSeries ? ' active' : ''}`,
      text: tab.label,
      onclick: () => {
        activeSeries = tab.key;
        tabs.querySelectorAll('.bb-tab').forEach((node, idx) => {
          node.classList.toggle('active', seriesOptions[idx].key === activeSeries);
        });
        renderGrid();
      },
    });
    tabs.appendChild(btn);
  });
  renderGrid();
  root.appendChild(tabs);
  root.appendChild(grid);

  /* ---- 实物兑换区 ---- */
  const redeemables = data.gallery.filter((c) => c.count > 0);
  root.appendChild(el('div', { class: 'section-head' }, [
    el('h3', { text: '实物兑换' }),
    el('span', { class: 'hint', text: '消耗 1 个副本，得到兑现码，家长核销' }),
  ]));
  const redeemPanel = el('section', { class: 'panel', style: 'padding:13px' });
  if (!redeemables.length) {
    redeemPanel.appendChild(el('div', { style: 'font-size:12px;color:#a3928a;line-height:1.7',
      text: '还没有可兑换的副本。开出重复角色后，可在这里换成实物奖励。' }));
  } else {
    redeemables.forEach((c) => {
      redeemPanel.appendChild(el('div', { class: 'row-between', style: 'padding:8px 0;border-top:1px solid #f6ede0' }, [
        el('div', { class: 'row', style: 'gap:9px;min-width:0' }, [
          el('img', { src: c.image, alt: c.name, style: 'width:38px;height:38px;border-radius:8px;object-fit:contain;background:#fdf8f0' }),
          el('div', { style: 'min-width:0' }, [
            el('div', { style: 'font-size:12.5px;font-weight:800', text: `${c.name} ×${c.count}` }),
            el('div', { style: 'font-size:10.5px;color:#a3928a', text: `可兑 ¥${c.value_cny} · 每月每角色 1 次` }),
          ]),
        ]),
        el('button', { class: 'btn soft sm', text: '兑换', onclick: () => doRedeem(c) }),
      ]));
    });
  }
  root.appendChild(redeemPanel);

  /* ---- 玩法说明 ---- */
  root.appendChild(el('section', { class: 'panel', style: 'padding:13px' }, [
    el('div', { style: 'font-size:12px;font-weight:800;margin-bottom:6px', text: '玩法' }),
    ...[
      `每天首次进入盲盒页自动领 ${data.daily.tickets} 张免费券，跨设备不重复领取；到账的券可保留，未访问的日期不补领。`,
      `开盒消耗盲盒券：单开 ${data.costs.single} 张，十连 ${data.costs.ten} 张。`,
      `概率：${RARITY_ORDER.filter((r) => data.rates[r] !== undefined).map((r) => `${r} ${data.rates[r]}%`).join(' · ')}。`,
      'SR / SSR / UR 均可换实物，重复角色返还盲盒券（SR +1 / SSR +2 / UR +3）。',
      `积分兑换：${data.exchange.points} 积分 = 1 张盲盒券，每天最多兑换 ${data.exchange.daily_limit} 张。`,
      `角色回炉计划：N / R / SR / SSR 每 ${data.recycle?.cost || 5} 个同稀有度副本可回炉换开 1 个对应品级盲盒，扣除副本后收藏册仍永久保留解锁，不消耗盲盒券也不重置保底。`,
    ].map((t) => el('div', { style: 'font-size:11.5px;color:#6b5b52;line-height:1.8', text: `· ${t}` })),
  ]));

  root.appendChild(el('button', {
    class: 'btn ghost full', style: 'margin-top:4px', text: '💌 去许愿墙提意见（得盲盒券）',
    onclick: () => { location.hash = '#/wishes'; },
  }));

  view.innerHTML = '';
  view.appendChild(root);

  /* ---------- 交互 ---------- */

  async function doDraw(count) {
    drawBtn.disabled = true;
    tenBtn.disabled = true;
    boxImg.style.transform = 'rotate(-6deg) scale(1.04)';
    try {
      const res = await api.drawBlindbox(count, `${Date.now()}-${count}`);
      showDrawResult(res, () => renderBlindbox(view));
    } catch (err) {
      toast(err.message || '开盒失败');
      drawBtn.disabled = false;
      tenBtn.disabled = false;
      boxImg.style.transform = '';
    }
  }

  drawBtn.addEventListener('click', () => doDraw(1));
  tenBtn.addEventListener('click', () => doDraw(10));

  async function doExchange() {
    exchangeBtn.disabled = true;
    try {
      const count = Number(exchangeCount.value);
      await api.exchangeBlindbox(count);
      toast(`兑换成功，获得 ${count} 张盲盒券`);
      await renderBlindbox(view);
    } catch (err) {
      toast(err.message || '兑换失败');
      exchangeBtn.disabled = maxExchange < 1;
    }
  }

  async function doRedeem(c) {
    openSheet(el('div', {}, [
      el('div', { style: 'font-size:12.5px;color:#5c4b42;line-height:1.8',
        text: `用 1 个「${c.name}」副本兑换 ¥${c.value_cny} 实物奖励？兑换后副本减少，收藏册仍保留。` }),
      el('button', { class: 'btn full', style: 'margin-top:14px', text: '确认兑换',
        onclick: async () => {
          try {
            const res = await api.redeemBlindbox(c.id);
            document.getElementById('overlay').hidden = true;
            showRedeemResult(res);
          } catch (err) {
            toast(err.message || '兑换失败');
          }
        } }),
      el('button', { class: 'btn ghost full', style: 'margin-top:8px', text: '取消',
        onclick: () => { document.getElementById('overlay').hidden = true; } }),
    ]), { title: '兑换实物' });
  }

  function showRedeemResult(res) {
    openSheet(el('div', { style: 'text-align:center' }, [
      el('div', { style: 'font-size:34px', text: '🎉' }),
      el('div', { style: 'font-size:14px;font-weight:800;margin-top:6px', text: `${res.name} 兑换成功` }),
      el('div', { style: 'font-size:12px;color:#6b5b52;margin-top:6px', text: `面值 ¥${res.value_cny} · 剩余副本 ${res.copies_left}` }),
      el('div', {
        style: 'font-family:ui-monospace,monospace;font-size:19px;font-weight:800;letter-spacing:.08em;' +
          'background:#f0fdf4;color:#047857;border-radius:11px;padding:13px;margin-top:14px',
        text: res.code,
      }),
      el('div', { style: 'font-size:11.5px;color:#a3928a;margin-top:9px;line-height:1.7', text: res.note }),
      el('button', { class: 'btn full', style: 'margin-top:15px', text: '知道了',
        onclick: () => { document.getElementById('overlay').hidden = true; renderBlindbox(view); } }),
    ]), { title: '兑现码' });
  }
}

/* ---------- 开盒结果（含开盒动画） ---------- */

function showDrawResult(res, onClose) {
  const grid = el('div', { class: 'bb-draw-grid' + (res.results.length > 1 ? ' ten' : '') });

  res.results.forEach((r, i) => {
    const item = el('div', { class: `bb-draw-item ${rarityClass(r.rarity)}` });
    item.style.animationDelay = `${i * 90}ms`;
    item.appendChild(el('div', { class: 'bb-spark' }));
    item.appendChild(el('img', { src: r.image, alt: r.name }));
    if (r.is_new) item.appendChild(el('div', { class: 'new-tag', text: 'NEW' }));
    item.appendChild(el('div', { class: 'bb-nm', text: r.name }));
    if (r.edition) item.appendChild(el('div', { class: 'bb-edition', text: r.edition }));
    item.appendChild(el('div', { class: 'bb-rar ' + rarityClass(r.rarity), text: r.rarity }));
    grid.appendChild(item);
  });

  const summary = el('div', { class: 'reward-row', style: 'justify-content:center;margin-top:14px' }, [
    el('span', { class: 'reward-pill', text: `剩余盲盒券 ${res.tickets}` }),
    res.tickets_back > 0 ? el('span', { class: 'reward-pill', text: `重复返还 +${res.tickets_back} 券` }) : null,
    el('span', { class: 'reward-pill', text: `已解锁 ${res.unlocked}/${res.total}` }),
  ]);

  const actions = el('div', { class: 'row', style: 'gap:8px;margin-top:15px' }, [
    el('button', { class: 'btn', style: 'flex:1', text: res.box_name ? '继续回炉' : '再开一次',
      onclick: () => { document.getElementById('overlay').hidden = true; onClose?.(); } }),
    el('button', { class: 'btn ghost', style: 'flex:1', text: '看收藏册',
      onclick: () => { document.getElementById('overlay').hidden = true; onClose?.(); } }),
  ]);

  let sub = res.new_unlocks.length ? `🎉 新解锁 ${res.new_unlocks.length} 个角色` : '都是老朋友啦';
  if (res.box_name) {
    const consumedText = (res.consumed || []).map((c) => `${c.name} ×${c.count}`).join('、');
    const unlockPart = res.new_unlocks.length ? ` · 🎉 新解锁 ${res.new_unlocks.length} 个` : '';
    sub = `♻️ ${res.box_name}${consumedText ? ` · 已消耗 ${consumedText}` : ''}${unlockPart}`;
  }

  openSheet(el('div', {}, [grid, summary, actions]), {
    title: res.results.length > 1 ? `开盒结果 · ${res.results.length} 个` : '开盒结果',
    sub,
  });
}

/* ---------- 角色详情 ---------- */

function showCharacter(c) {
  if (!c.unlocked) {
    const hintTag = [
      c.edition || (c.series === 'limited' ? '明星与限量' : '经典系列'),
      RARITY_LABEL[c.rarity] || c.rarity,
    ].filter(Boolean).join(' · ');
    openSheet(el('div', { style: 'text-align:center;padding:10px 0' }, [
      el('img', { src: c.image, style: 'width:120px;height:120px;object-fit:contain;border-radius:12px;filter:grayscale(1) brightness(.7);opacity:.4;margin:0 auto;display:block' }),
      el('div', { class: 'row', style: 'justify-content:center;gap:6px;margin-top:10px' }, [
        el('span', { class: 'chip', text: hintTag }),
      ]),
      el('div', { style: 'font-size:13px;font-weight:800;margin-top:10px', text: '还未解锁' }),
      el('div', { style: 'font-size:12px;color:#a3928a;margin-top:5px;line-height:1.7', text: '开盲盒有机会遇到它。' }),
    ]), { title: '？？？' });
    return;
  }
  openSheet(el('div', { style: 'text-align:center' }, [
    el('img', { src: c.image, style: 'width:150px;height:150px;object-fit:contain;border-radius:14px;margin:0 auto;display:block' }),
    el('div', { class: 'row', style: 'justify-content:center;flex-wrap:wrap;gap:6px;margin-top:10px' }, [
      el('span', { class: `chip ${rarityClass(c.rarity)}`, text: c.rarity }),
      c.edition ? el('span', { class: 'chip', text: c.edition }) : null,
      c.accessory ? el('span', { class: 'chip', text: c.accessory }) : null,
      el('span', { class: 'chip', text: `副本 ×${c.count}` }),
    ]),
    el('div', { style: 'font-size:13px;font-weight:800;margin-top:11px', text: c.en || '' }),
    el('div', { style: 'font-size:12px;color:#0f766e;margin-top:6px', text: `「${c.quote}」` }),
    el('div', { style: 'font-size:12px;color:#6b5b52;line-height:1.8;margin-top:9px;text-align:left', text: c.story }),
    el('div', { style: 'font-size:11.5px;color:#a3928a;margin-top:10px', text: `实物兑换面值 ¥${c.value_cny}` }),
  ]), { title: c.name });
}
