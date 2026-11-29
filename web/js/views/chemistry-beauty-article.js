/* 长文专题：烧杯里的微观宇宙：如何触摸化学之美与破解学习密码（含原创 SVG 插图与 A4 打印排版） */

import { renderEssayArticle } from './essay-shell.js';

const ARTICLE_HTML = `
<header class="ig-hero">
  <div class="ig-kicker">理科思维与学习密码 · 学科审美 · 可打印收藏版</div>
  <h1 class="ig-title">烧杯里的微观宇宙：如何触摸化学之美与破解学习密码</h1>
  <p class="ig-lead">化学不是“理科中的文科”，也不是背不完的方程式。它是连接冰冷物理法则与绚烂生命之间的那座桥梁，是微观电子重组涌现出的宏观奇迹。</p>
</header>

<p>在高中理科的版图中，化学往往处于一个尴尬的位置：它既没有物理那样纯粹严密的数学推导，也不像生物那样直接触碰生命的奇迹。对很多学生来说，化学似乎就是一堆背不完的方程式、记不清的沉淀颜色和永远在配平的氧化还原反应。</p>
<p>当化学沦为“理科中的文科”，被当作纯记忆学科来学时，它的魅力就被彻底扼杀了。</p>
<p>要真正学好化学，我们必须先跳出繁琐的考点，去看看这门学科在人类知识体系中到底扮演着什么角色，它的美究竟藏在哪里。</p>

<h2>一、承上启下：化学学科的核心特征</h2>
<p>如果说物理学研究的是宇宙的基本法则（如力、场、能量），生物学研究的是最复杂的系统（生命），那么<strong>化学，就是连接冰冷法则与绚烂生命之间的那座桥梁。</strong></p>
<p>化学的核心特征可以概括为两个字：<strong>重组</strong>。</p>
<p>它不关心原子核内部的裂变（那是物理学家的事），它只关心原子和原子之间如何通过外层电子的交换与共享，组合成全新的分子。这种“重组”带来了一个迷人的哲学概念——<strong>涌现（Emergence）</strong>。</p>
<div class="ig-quote">剧毒的黄绿色气体（氯气）和扔进水里就会爆炸的活泼金属（钠），一旦发生化学反应，就会“涌现”出一种性质完全不同的白色晶体——氯化钠，也就是我们每天都在吃、且生命不可或缺的食盐。这就是化学的魔力：整体大于部分之和，微观的重组决定了宏观的巨变。</div>

<figure class="ig-fig">
  <div class="fig-wide">
    <svg viewBox="0 0 700 205" role="img" aria-label="化学承上启下的桥梁与涌现示意图">
      <rect x="12" y="16" width="144" height="70" rx="12" fill="#eff6ff" stroke="#93c5fd"/>
      <text x="84" y="44" text-anchor="middle" font-size="13" font-weight="800" fill="#1e3a8a">物理学</text>
      <text x="84" y="66" text-anchor="middle" font-size="11.5" fill="#475569">力、场、能量底层法则</text>

      <path d="M162 51 L190 51" stroke="#64748b" stroke-width="2.2"/><polygon points="188,46 196,51 188,56" fill="#64748b"/>

      <rect x="198" y="12" width="304" height="78" rx="12" fill="#f0fdfa" stroke="#5eead4" stroke-width="1.8"/>
      <text x="350" y="38" text-anchor="middle" font-size="14" font-weight="900" fill="#0f766e">⚗️ 化学：电子重组与「涌现」桥梁</text>
      <text x="350" y="60" text-anchor="middle" font-size="11.5" fill="#134e4a">原子通过外层电子的得失与共享，组合全新分子</text>
      <text x="350" y="78" text-anchor="middle" font-size="11" font-weight="700" fill="#0f766e">整体大于部分之和 · 微观重组决定宏观巨变</text>

      <path d="M508 51 L536 51" stroke="#64748b" stroke-width="2.2"/><polygon points="534,46 542,51 534,56" fill="#64748b"/>

      <rect x="544" y="16" width="144" height="70" rx="12" fill="#f0fdf4" stroke="#86efac"/>
      <text x="616" y="44" text-anchor="middle" font-size="13" font-weight="800" fill="#065f46">生物学</text>
      <text x="616" y="66" text-anchor="middle" font-size="11.5" fill="#475569">最复杂的生命奇迹</text>

      <!-- 下半部分：Na + Cl2 -> NaCl 涌现 -->
      <rect x="12" y="108" width="190" height="84" rx="12" fill="#fff7ed" stroke="#fed7aa"/>
      <text x="107" y="132" text-anchor="middle" font-size="13" font-weight="800" fill="#9a3412">活泼金属 Na（钠）</text>
      <text x="107" y="154" text-anchor="middle" font-size="11.5" fill="#57534e">遇水即燃爆，最外层 1 个电子</text>
      <text x="107" y="176" text-anchor="middle" font-size="11" font-weight="700" fill="#c2410c">“大方送出电子”</text>

      <text x="218" y="154" text-anchor="middle" font-size="18" font-weight="900" fill="#64748b">+</text>

      <rect x="234" y="108" width="190" height="84" rx="12" fill="#fefce8" stroke="#fde047"/>
      <text x="329" y="132" text-anchor="middle" font-size="13" font-weight="800" fill="#854d0e">剧毒黄绿气 Cl₂（氯）</text>
      <text x="329" y="154" text-anchor="middle" font-size="11.5" fill="#57534e">强氧化性窒息毒气，缺 1 个电子</text>
      <text x="329" y="176" text-anchor="middle" font-size="11" font-weight="700" fill="#a16207">“渴望抢夺电子”</text>

      <path d="M432 150 L466 150" stroke="#0f766e" stroke-width="2.6"/><polygon points="464,144 474,150 464,156" fill="#0f766e"/>
      <text x="450" y="138" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f766e">电子转移</text>

      <rect x="478" y="108" width="210" height="84" rx="12" fill="#f0fdfa" stroke="#5eead4" stroke-width="1.5"/>
      <text x="583" y="132" text-anchor="middle" font-size="13" font-weight="800" fill="#115e59">生命之盐 NaCl（氯化钠）</text>
      <text x="583" y="154" text-anchor="middle" font-size="11.5" fill="#334155">Na⁺ 与 Cl⁻ 离子键稳定晶格</text>
      <text x="583" y="176" text-anchor="middle" font-size="11" font-weight="700" fill="#0f766e">✨ 涌现出温和必需的白色晶体</text>
    </svg>
  </div>
  <div class="fig-narrow">
    <svg viewBox="0 0 340 310" role="img" aria-label="化学承上启下的桥梁与NaCl涌现（竖排）">
      <rect x="8" y="8" width="324" height="72" rx="12" fill="#f0fdfa" stroke="#5eead4" stroke-width="1.5"/>
      <text x="170" y="32" text-anchor="middle" font-size="13" font-weight="800" fill="#0f766e">物理法则 ──▶ ⚗️ 化学重组 ──▶ 生命奇迹</text>
      <text x="170" y="56" text-anchor="middle" font-size="11.5" fill="#134e4a">只关心原子通过外层电子交换/共享合成新分子</text>

      <rect x="8" y="92" width="154" height="96" rx="12" fill="#fff7ed" stroke="#fed7aa"/>
      <text x="85" y="116" text-anchor="middle" font-size="12.5" font-weight="800" fill="#9a3412">活泼金属 Na</text>
      <text x="85" y="138" font-size="11" text-anchor="middle" fill="#57534e">扔进水里即爆炸</text>
      <text x="85" y="164" font-size="11" text-anchor="middle" font-weight="700" fill="#c2410c">送出 1 个电子 →</text>

      <rect x="178" y="92" width="154" height="96" rx="12" fill="#fefce8" stroke="#fde047"/>
      <text x="255" y="116" text-anchor="middle" font-size="12.5" font-weight="800" fill="#854d0e">剧毒氯气 Cl₂</text>
      <text x="255" y="138" font-size="11" text-anchor="middle" fill="#57534e">黄绿窒息毒气</text>
      <text x="255" y="164" font-size="11" text-anchor="middle" font-weight="700" fill="#a16207">← 抢夺 1 个电子</text>

      <path d="M170 192 L170 206" stroke="#0f766e" stroke-width="2.4"/><polygon points="165,204 175,204 170,212" fill="#0f766e"/>

      <rect x="8" y="214" width="324" height="86" rx="12" fill="#f0fdfa" stroke="#5eead4" stroke-width="1.5"/>
      <text x="170" y="240" text-anchor="middle" font-size="13.5" font-weight="800" fill="#115e59">✨ 涌现：食盐 NaCl 白色晶体</text>
      <text x="170" y="264" text-anchor="middle" font-size="11.5" fill="#334155">双方达成八电子稳定结构，性质彻底颠覆</text>
      <text x="170" y="284" text-anchor="middle" font-size="11" font-weight="700" fill="#0f766e">整体大于部分之和，微观重组决定宏观巨变</text>
    </svg>
  </div>
  <div class="ig-cap">图 1：化学的魔力在于“涌现”——单质危险的钠与氯，通过一次电子转移重组出生命不可或缺的食盐</div>
</figure>

<h2>二、浪漫与秩序：如何体会化学之美？</h2>
<p>当你停止死记硬背，开始用“上帝视角”俯瞰这门学科时，你会发现化学充满了极致的秩序美与浪漫。</p>

<h3>1. 元素周期表：宇宙的终极“密码本”</h3>
<p>门捷列夫的元素周期表，绝不是一张用来背诵的表格，它是人类智慧的最高结晶之一。宇宙中千变万化的物质，竟然被完美地收纳在一张充满周期性、节奏感和对仗美的网格里。只要知道一个元素在这张表里的位置，你就能精准预测它的脾气、它喜欢和谁交朋友（反应）、它构成的世界是什么颜色。这是一种掌控宇宙底层规律的极致快感。</p>

<h3>2. 化学键：微观世界的“人情世故”</h3>
<p>原子为什么会结合？因为它们都不安分，都渴望达到最稳定的状态（八电子稳定结构）。</p>
<p>为了稳定，有的原子极其大方地送出电子（金属），有的原子极其自私地抢夺电子（非金属），它们结合成了<strong>“离子键”</strong>；而有的原子势均力敌，决定和平共享电子，这就是<strong>“共价键”</strong>。你会发现，微观世界里电子的流转与得失，像极了人类社会的妥协、合作与共赢。</p>

<h2>三、破局之道：用正确的方法学习高中化学</h2>
<p>明白了化学的美，我们该如何将其落地到高中化学的学习中？千万不要再把化学当成文科来背，你需要建立以下三个核心思维：</p>

<h3>第一，死磕“结构决定性质”这个绝对真理</h3>
<p>这是化学的第一性原理。永远不要孤立地去背“二氧化硫能使品红褪色”，而是要去问“二氧化硫的分子结构是什么？其中硫元素的化合价是多少？这个化合价决定了它具有还原性还是氧化性？”</p>
<p>只要你搞懂了物质的微观结构和电子排布，它所有的物理性质和化学反应，都可以被逻辑推导出来。<strong>记忆是有限的，但推导是无限的。</strong></p>

<h3>第二，抓住“两大引擎”：氧化还原与离子反应</h3>
<p>高中无机化学千变万化的方程式，其实 80% 都可以归结为两件事：</p>
<ol>
  <li><strong>电子的转移（氧化还原反应）：</strong>谁抢了电子，谁失去了电子？记住“升失氧，降得还”的口诀背后，是化合价的升降与电子得失的守恒。</li>
  <li><strong>离子的重组（离子反应）：</strong>在水溶液里，大家拆成离子，看看谁和谁能组成沉淀、气体或水（弱电解质），谁能“修成正果”离开溶液，反应就会向哪个方向进行。</li>
</ol>
<p>把这两个引擎研究透彻，你就不需要背方程式了，你可以自己“写”出甚至“发明”方程式。</p>

<h3>第三，建立“宏观现象—微观本质—符号表达”的三角映射</h3>
<p>看到烧杯里冒出红棕色的气体（宏观现象），你要能在脑海中自动播放铜原子和浓硝酸之间电子疯狂转移的动画（微观本质），最后再把这个动画用化学方程式 <code>Cu + 4HNO₃(浓) = Cu(NO₃)₂ + 2NO₂↑ + 2H₂O</code> 翻译出来（符号表达）。能在脑海里随时切换这三个视角，你的化学就真正入门了。</p>

<figure class="ig-fig">
  <div class="fig-wide">
    <svg viewBox="0 0 700 228" role="img" aria-label="化学思维三重表征与两大引擎图">
      <rect x="12" y="14" width="388" height="200" rx="14" fill="#eff6ff" stroke="#93c5fd" stroke-width="1.5"/>
      <text x="28" y="38" font-size="13.5" font-weight="800" fill="#1e3a8a">三重表征三角映射（铜 + 浓硝酸）</text>

      <!-- 三角顶点连线 -->
      <line x1="206" y1="68" x2="96" y2="150" stroke="#3b82f6" stroke-width="2" stroke-dasharray="4 3"/>
      <line x1="206" y1="68" x2="316" y2="150" stroke="#3b82f6" stroke-width="2" stroke-dasharray="4 3"/>
      <line x1="96" y1="150" x2="316" y2="150" stroke="#3b82f6" stroke-width="2" stroke-dasharray="4 3"/>

      <rect x="134" y="48" width="144" height="40" rx="10" fill="#ffffff" stroke="#60a5fa"/>
      <text x="206" y="66" text-anchor="middle" font-size="11.5" font-weight="800" fill="#b45309">宏观现象</text>
      <text x="206" y="81" text-anchor="middle" font-size="10.5" fill="#475569">烧杯冒红棕色气体</text>

      <rect x="26" y="138" width="150" height="44" rx="10" fill="#ffffff" stroke="#60a5fa"/>
      <text x="101" y="156" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0f766e">微观本质</text>
      <text x="101" y="172" text-anchor="middle" font-size="10.5" fill="#475569">Cu 失电子 → NO₃⁻ 得电子</text>

      <rect x="234" y="138" width="152" height="44" rx="10" fill="#ffffff" stroke="#60a5fa"/>
      <text x="310" y="156" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1d4ed8">符号表达</text>
      <text x="310" y="172" text-anchor="middle" font-size="10" fill="#334155">Cu+4HNO₃=Cu(NO₃)₂+2NO₂↑…</text>

      <text x="206" y="202" text-anchor="middle" font-size="11" font-weight="700" fill="#1e3a8a">脑海里随时能切换三个视角，化学才算入门</text>

      <!-- 右侧：第一性原理与两大引擎 -->
      <rect x="416" y="14" width="272" height="200" rx="14" fill="#fffbeb" stroke="#fcd34d" stroke-width="1.5"/>
      <text x="432" y="38" font-size="13.5" font-weight="800" fill="#92400e">第一性原理 &amp; 两大反应引擎</text>
      <rect x="432" y="50" width="240" height="42" rx="9" fill="#ffffff" stroke="#fde68a"/>
      <text x="444" y="68" font-size="11.5" font-weight="800" fill="#b45309">真理：结构决定性质</text>
      <text x="444" y="84" font-size="10.5" fill="#57534e">先看化合价与结构，再推氧化/还原性</text>

      <rect x="432" y="102" width="240" height="46" rx="9" fill="#ffffff" stroke="#fde68a"/>
      <text x="444" y="121" font-size="11.5" font-weight="800" fill="#0f766e">引擎 1：氧化还原（电子转移）</text>
      <text x="444" y="138" font-size="10.5" fill="#57534e">化合价升降守恒 · 升失氧、降得还</text>

      <rect x="432" y="158" width="240" height="46" rx="9" fill="#ffffff" stroke="#fde68a"/>
      <text x="444" y="177" font-size="11.5" font-weight="800" fill="#1d4ed8">引擎 2：离子反应（离子重组）</text>
      <text x="444" y="194" font-size="10.5" fill="#57534e">生成沉淀、气体或水，推动反应进行</text>
    </svg>
  </div>
  <div class="fig-narrow">
    <svg viewBox="0 0 340 390" role="img" aria-label="化学思维三重表征与两大引擎（竖排）">
      <rect x="8" y="8" width="324" height="190" rx="14" fill="#eff6ff" stroke="#93c5fd" stroke-width="1.5"/>
      <text x="22" y="32" font-size="13" font-weight="800" fill="#1e3a8a">① 三重表征三角映射</text>
      <line x1="170" y1="68" x2="88" y2="144" stroke="#3b82f6" stroke-width="1.8" stroke-dasharray="4 3"/>
      <line x1="170" y1="68" x2="252" y2="144" stroke="#3b82f6" stroke-width="1.8" stroke-dasharray="4 3"/>
      <line x1="88" y1="144" x2="252" y2="144" stroke="#3b82f6" stroke-width="1.8" stroke-dasharray="4 3"/>
      <rect x="96" y="42" width="148" height="38" rx="9" fill="#fff" stroke="#60a5fa"/>
      <text x="170" y="60" text-anchor="middle" font-size="11.5" font-weight="800" fill="#b45309">宏观现象</text>
      <text x="170" y="74" text-anchor="middle" font-size="10" fill="#475569">烧杯冒红棕色气体</text>
      <rect x="18" y="134" width="144" height="44" rx="9" fill="#fff" stroke="#60a5fa"/>
      <text x="90" y="152" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0f766e">微观本质</text>
      <text x="90" y="168" text-anchor="middle" font-size="10" fill="#475569">电子向 NO₃⁻ 转移动画</text>
      <rect x="178" y="134" width="144" height="44" rx="9" fill="#fff" stroke="#60a5fa"/>
      <text x="250" y="152" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1d4ed8">符号表达</text>
      <text x="250" y="168" text-anchor="middle" font-size="10" fill="#334155">Cu + 4HNO₃ → NO₂↑</text>

      <rect x="8" y="210" width="324" height="172" rx="14" fill="#fffbeb" stroke="#fcd34d" stroke-width="1.5"/>
      <text x="22" y="234" font-size="13" font-weight="800" fill="#92400e">② 第一性原理 &amp; 两大引擎</text>
      <text x="22" y="262" font-size="12" font-weight="700" fill="#b45309">• 结构决定性质：看化合价与电子排布推反应</text>
      <text x="22" y="292" font-size="12" font-weight="700" fill="#0f766e">• 氧化还原引擎：电子转移 · 化合价升降守恒</text>
      <text x="22" y="322" font-size="12" font-weight="700" fill="#1d4ed8">• 离子反应引擎：生成沉淀、气体或弱电解质</text>
      <text x="22" y="358" font-size="11" fill="#78716c">用逻辑推导代替死记硬背，自己就能写出方程式</text>
    </svg>
  </div>
  <div class="ig-cap">图 2：把化学从“记忆清单”变成“推导工具”的三重表征与两大核心引擎</div>
</figure>

<section class="ig-appendix">
  <h2>四、结语：做微观宇宙的造物主</h2>
  <p>化学，是一门教你如何“透过现象看本质”的学科。</p>
  <p>当你真正学懂了化学，你眼前的世界将不再是平面的。你看到的燃烧不再只是火焰，而是氧分子疯狂撕裂碳氢键的狂欢；你看到的生锈不再是破败，而是钢铁向自然状态缓慢妥协的叹息。</p>
  <p style="margin-bottom:0"><strong>不要用背诵去亵渎这门神奇的学科。拿起你的纸笔，去推导电子的流转，去预测未知物质的诞生，去烧杯里，做那个微观宇宙的造物主。</strong></p>
</section>
`;

export async function renderChemistryBeautyArticle(view) {
  return renderEssayArticle(view, {
    slug: 'chemistry-beauty',
    shortTitle: '烧杯里的微观宇宙',
    orderNo: 5,
    html: ARTICLE_HTML,
    ctaLabel: '⚗️ 去化学有声动画馆',
    ctaRoute: '#/chemistry-anim',
  });
}
