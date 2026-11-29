/* 长文专栏：手机与电动汽车的锂离子电池原理（高二选必一电化学巅峰实战 · 含双端原创 SVG 插图与 A4 打印排版） */

import { renderEssayArticle } from './essay-shell.js';

const ARTICLE_HTML = `
<header class="ig-hero">
  <div class="ig-kicker">高二选必一 · 电化学硬核专栏 · 手机与新能源车原理 · 可打印收藏版</div>
  <h1 class="ig-title">从口袋里的手机到飞驰的电动车：一块锂离子电池里的高二电化学</h1>
  <p class="ig-lead">每次给手机插上快充线、每次踩下电动车的电门，电池内部都在上演一场精密的“摇椅式”氧化还原接力。读懂原电池、电解池、隔膜、LFP 与三元锂的底层化学，高二电化学大题与现实科技就彻底打通了。</p>
</header>

<p>翻开高二选择性必修一《化学反应原理》第四章，原电池与电解池几乎是所有理科生的“分水岭”。很多人背了无数电极反应式，却依然在考场上被陌生的二次电池（如锂离子电池、全钒液流电池、钠离子电池）绕晕。其实，你此刻捧在手里的手机、马路上飞驰的新能源汽车，就是课本上最经典、最硬核的电化学模型。</p>

<h2>一、解剖一块锂离子电芯：四大核心组件与“摇椅”结构</h2>
<p>锂离子电池被称为<strong>“摇椅式电池（Rocking-Chair Battery）”</strong>，因为充放电过程中并没有金属锂单质的简单消耗，而是 <code>Li⁺</code> 在正负极晶格的“空房间”之间来回嵌入（Intercalation）与脱嵌（De-intercalation）。拆开一颗手机或动力电芯，核心只有四样东西：</p>
<ul>
  <li><strong>负极（常用石墨 <code>C₆</code>）</strong>：碳原子呈层状六元环排列，层间距恰好能容纳锂离子嵌入形成 <code>LiₓC₆</code>，电势极低（接近 <code>Li⁺/Li</code> 标准电势 <code>-3.04 V</code>），提供强大的“失电子驱动力”。</li>
  <li><strong>正极（过渡金属锂氧化物）</strong>：手机常用层状钴酸锂（<code>LiCoO₂</code>），新能源车主流是橄榄石型<strong>磷酸铁锂（<code>LiFePO₄</code>）</strong>或层状<strong>三元锂（<code>LiNiₓCoᵧMn_zO₂</code>，简称 NCM）</strong>。真正发生化合价升降的是其中的过渡金属离子（如 <code>Co³⁺/Co⁴⁺</code>、<code>Fe²⁺/Fe³⁺</code>、<code>Ni²⁺/Ni³⁺/Ni⁴⁺</code>）。</li>
  <li><strong>非水有机电解液（<code>LiPF₆</code> 溶于碳酸酯溶剂）</strong>：高二高频考点——<strong>锂离子电池绝不能用水作溶剂！</strong>因为嵌入石墨的锂极活泼，遇水会剧烈反应放出氢气（<code>2Li + 2H₂O = 2LiOH + H₂↑</code>），直接鼓包起火。</li>
  <li><strong>微孔聚烯烃隔膜（PP/PE）</strong>：电芯的生死防线，职责只有六个字——<strong>通离子、阻电子</strong>。它允许 <code>Li⁺</code> 携带电荷在内电路穿梭，却死死拦住电子，逼着电子必须绕道外电路去点亮屏幕或驱动电机。</li>
</ul>

<figure class="ig-fig">
  <div class="fig-wide">
    <svg viewBox="0 0 700 240" role="img" aria-label="锂离子电池摇椅式充放电剖面图">
      <rect x="8" y="10" width="684" height="220" rx="14" fill="#0f172a"/>
      <text x="26" y="34" font-size="13.5" font-weight="800" fill="#5eead4">摇椅式锂离子电池剖面：放电（原电池） vs 充电（电解池）</text>

      <!-- 外电路导线 -->
      <path d="M130 74 L130 48 L570 48 L570 74" fill="none" stroke="#94a3b8" stroke-width="2.4"/>
      <rect x="278" y="34" width="144" height="28" rx="14" fill="#1e293b" stroke="#facc15" stroke-width="1.5"/>
      <text x="350" y="52" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fde047">外电路：芯片 / 电机 / 充电器</text>
      <text x="206" y="42" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fb923c">放电 e⁻ →</text>
      <text x="494" y="42" text-anchor="middle" font-size="10.5" font-weight="700" fill="#38bdf8">← 充电 e⁻</text>

      <!-- 负极石墨 -->
      <rect x="34" y="74" width="192" height="136" rx="10" fill="#1e293b" stroke="#60a5fa" stroke-width="1.6"/>
      <text x="130" y="96" text-anchor="middle" font-size="12.5" font-weight="800" fill="#93c5fd">石墨负极 LiₓC₆</text>
      <line x1="50" y1="114" x2="210" y2="114" stroke="#475569" stroke-width="3"/>
      <line x1="50" y1="138" x2="210" y2="138" stroke="#475569" stroke-width="3"/>
      <line x1="50" y1="162" x2="210" y2="162" stroke="#475569" stroke-width="3"/>
      <circle cx="88" cy="126" r="6" fill="#2dd4bf"/><circle cx="152" cy="150" r="6" fill="#2dd4bf"/>
      <text x="130" y="186" text-anchor="middle" font-size="10.5" fill="#cbd5e1">放电作负极（氧化脱锂）</text>
      <text x="130" y="202" text-anchor="middle" font-size="10.5" fill="#7dd3fc">充电作阴极（还原嵌锂）</text>

      <!-- 微孔隔膜 -->
      <rect x="334" y="74" width="32" height="136" rx="6" fill="#334155" stroke="#94a3b8" stroke-dasharray="5 4"/>
      <text x="350" y="142" text-anchor="middle" font-size="10.5" font-weight="800" fill="#e2e8f0">隔</text>
      <text x="350" y="158" text-anchor="middle" font-size="10.5" font-weight="800" fill="#e2e8f0">膜</text>

      <!-- 内电路 Li+ 箭头 -->
      <path d="M236 122 L326 122" stroke="#fb923c" stroke-width="2.4"/><polygon points="322,117 332,122 322,127" fill="#fb923c"/>
      <path d="M372 122 L462 122" stroke="#fb923c" stroke-width="2.4"/><polygon points="458,117 468,122 458,127" fill="#fb923c"/>
      <text x="282" y="114" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fdba74">放电 Li⁺ →</text>
      <text x="418" y="114" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fdba74">放电 Li⁺ →</text>

      <path d="M462 174 L372 174" stroke="#38bdf8" stroke-width="2.4"/><polygon points="376,169 366,174 376,179" fill="#38bdf8"/>
      <path d="M326 174 L236 174" stroke="#38bdf8" stroke-width="2.4"/><polygon points="240,169 230,174 240,179" fill="#38bdf8"/>
      <text x="418" y="192" text-anchor="middle" font-size="10.5" font-weight="800" fill="#7dd3fc">← 充电 Li⁺</text>
      <text x="282" y="192" text-anchor="middle" font-size="10.5" font-weight="800" fill="#7dd3fc">← 充电 Li⁺</text>

      <!-- 正极氧化物 -->
      <rect x="474" y="74" width="192" height="136" rx="10" fill="#1e293b" stroke="#f59e0b" stroke-width="1.6"/>
      <text x="570" y="96" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fde68a">正极 Li₁₋ₓMO₂ / LiFePO₄</text>
      <rect x="494" y="110" width="152" height="14" rx="4" fill="#92400e" opacity=".7"/>
      <rect x="494" y="136" width="152" height="14" rx="4" fill="#92400e" opacity=".7"/>
      <circle cx="536" cy="130" r="6" fill="#2dd4bf"/><circle cx="604" cy="130" r="6" fill="#2dd4bf"/>
      <text x="570" y="186" text-anchor="middle" font-size="10.5" fill="#fde68a">放电作正极（还原嵌锂）</text>
      <text x="570" y="202" text-anchor="middle" font-size="10.5" fill="#7dd3fc">充电作阳极（氧化脱锂）</text>
    </svg>
  </div>
  <div class="fig-narrow">
    <svg viewBox="0 0 340 310" role="img" aria-label="锂离子电池充放电示意图（竖排）">
      <rect x="8" y="8" width="324" height="294" rx="14" fill="#0f172a"/>
      <text x="170" y="34" text-anchor="middle" font-size="13" font-weight="800" fill="#5eead4">摇椅式锂电池：放电 vs 充电</text>

      <rect x="24" y="48" width="292" height="72" rx="10" fill="#1e293b" stroke="#60a5fa"/>
      <text x="170" y="72" text-anchor="middle" font-size="12.5" font-weight="800" fill="#93c5fd">石墨负极 LiₓC₆</text>
      <text x="170" y="94" text-anchor="middle" font-size="11" fill="#fdba74">放电：负极氧化脱锂（LiₓC₆ − xe⁻ = C₆ + xLi⁺）</text>
      <text x="170" y="112" text-anchor="middle" font-size="11" fill="#7dd3fc">充电：阴极还原嵌锂（接电源负极）</text>

      <rect x="24" y="136" width="292" height="44" rx="8" fill="#334155" stroke="#94a3b8" stroke-dasharray="5 3"/>
      <text x="170" y="156" text-anchor="middle" font-size="11.5" font-weight="800" fill="#f8fafc">微孔隔膜 + 非水有机电解液</text>
      <text x="170" y="172" text-anchor="middle" font-size="10.5" fill="#fde047">通 Li⁺、阻电子 · 放电向下 / 充电向上</text>

      <rect x="24" y="196" width="292" height="90" rx="10" fill="#1e293b" stroke="#f59e0b"/>
      <text x="170" y="220" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fde68a">正极 Li₁₋ₓMO₂ 或 LiFePO₄</text>
      <text x="170" y="244" text-anchor="middle" font-size="11" fill="#fdba74">放电：正极还原嵌锂（过渡金属降价）</text>
      <text x="170" y="264" text-anchor="middle" font-size="11" fill="#7dd3fc">充电：阳极氧化脱锂（接电源正极）</text>
    </svg>
  </div>
  <div class="ig-cap">图 1：电子走外电路做功，Li⁺ 穿隔膜走内电路——充放电本质是同一个可逆氧化还原反应的正反切换</div>
</figure>

<h2>二、放电（原电池）与充电（电解池）：电极反应式一步写准</h2>
<p>高二电化学最核心的规律是<strong>「放电自发当原电池，充电强制当电解池；充电电极反应恰好是放电电极反应的逆过程」</strong>。以手机最经典的钴酸锂电池为例（总反应：<code>LiₓC₆ + Li₁₋ₓCoO₂ ⇌(放电/充电) C₆ + LiCoO₂</code>）：</p>
<ul>
  <li><strong>放电（原电池：化学能 → 电能）</strong>
    <ul>
      <li><strong>负极（失电子，氧化反应）</strong>：<code>LiₓC₆ − xe⁻ = C₆ + xLi⁺</code></li>
      <li><strong>正极（得电子，还原反应）</strong>：<code>Li₁₋ₓCoO₂ + xLi⁺ + xe⁻ = LiCoO₂</code></li>
      <li><strong>离子迁移</strong>：阳离子 <code>Li⁺</code> 经电解液与隔膜，由负极移向正极（口诀：<strong>原电池阳离子奔正极</strong>）。</li>
    </ul>
  </li>
  <li><strong>充电（电解池：电能 → 化学能）</strong>
    <ul>
      <li><strong>接线原则（必考）</strong>：<strong>正接正（作阳极）、负接负（作阴极）</strong>。</li>
      <li><strong>阳极（原正极，失电子氧化）</strong>：<code>LiCoO₂ − xe⁻ = Li₁₋ₓCoO₂ + xLi⁺</code></li>
      <li><strong>阴极（原负极，得电子还原）</strong>：<code>C₆ + xLi⁺ + xe⁻ = LiₓC₆</code></li>
      <li><strong>离子迁移</strong>：阳离子 <code>Li⁺</code> 奔向阴极重新嵌入石墨层间（口诀：<strong>电解池阳离子奔阴极</strong>）。</li>
    </ul>
  </li>
</ul>
<div class="ig-quote">高二考场万能校验法：只要先写出总反应，再按「负极氧化、正极还原」拆出放电两极，充电时直接把负极方程倒写就是阴极、把正极方程倒写就是阳极，并且永远满足「充电阳极接电源正极」。</div>

<h2>三、磷酸铁锂（LFP）vs 三元锂（NCM）：材料化学决定车企路线</h2>
<p>买新能源车时销售常说的“磷酸铁锂更安全、三元锂续航更长”，背后其实是选必二<strong>《物质结构与性质》</strong>里的化学键与晶体结构差异：</p>

<figure class="ig-fig">
  <div class="fig-wide">
    <svg viewBox="0 0 700 206" role="img" aria-label="磷酸铁锂 LFP 与三元锂 NCM 化学结构与性能对比">
      <rect x="12" y="12" width="328" height="182" rx="14" fill="#f0fdfa" stroke="#5eead4" stroke-width="1.5"/>
      <text x="28" y="38" font-size="14" font-weight="800" fill="#115e59">磷酸铁锂（LFP · LiFePO₄）</text>
      <text x="28" y="58" font-size="11.5" font-weight="700" fill="#0f766e">橄榄石型三维骨架 · 强 P—O 共价键锁死氧原子</text>
      <line x1="28" y1="68" x2="324" y2="68" stroke="#99f6e4"/>
      <text x="28" y="92" font-size="12" fill="#334155">• 电压平台：~3.2 V（能量密度中等）</text>
      <text x="28" y="116" font-size="12" fill="#334155">• 热分解温度：&gt; 500 ℃，针刺不易释氧起火</text>
      <text x="28" y="140" font-size="12" fill="#334155">• 优势：超长循环寿命（3000+次）、不含昂贵钴</text>
      <text x="28" y="164" font-size="12" fill="#b45309">• 短板：一维锂离子通道，低温扩散变慢、冬季衰减明显</text>

      <rect x="360" y="12" width="328" height="182" rx="14" fill="#eff6ff" stroke="#93c5fd" stroke-width="1.5"/>
      <text x="376" y="38" font-size="14" font-weight="800" fill="#1e3a8a">三元锂（NCM · LiNiₓCoᵧMn_zO₂）</text>
      <text x="376" y="58" font-size="11.5" font-weight="700" fill="#1d4ed8">二维层状结构 · Ni 提容量 / Co 稳结构 / Mn 降成本</text>
      <line x1="376" y1="68" x2="672" y2="68" stroke="#bfdbfe"/>
      <text x="376" y="92" font-size="12" fill="#334155">• 电压平台：~3.7 V（高能量密度、长续航主力）</text>
      <text x="376" y="116" font-size="12" fill="#334155">• 低温表现：二维扩散快，北方冬天续航更抗打</text>
      <text x="376" y="140" font-size="12" fill="#334155">• 变价协同：Ni²⁺→Ni⁴⁺ 贡献高比容量</text>
      <text x="376" y="164" font-size="12" fill="#b91c1c">• 挑战：~200 ℃ 可能晶格释氧，依赖严密热管理与 BMS</text>
    </svg>
  </div>
  <div class="fig-narrow">
    <svg viewBox="0 0 340 346" role="img" aria-label="LFP 与 NCM 对比（竖排）">
      <rect x="8" y="8" width="324" height="158" rx="14" fill="#f0fdfa" stroke="#5eead4" stroke-width="1.5"/>
      <text x="22" y="34" font-size="13.5" font-weight="800" fill="#115e59">磷酸铁锂（LFP · LiFePO₄）</text>
      <text x="22" y="56" font-size="11.5" font-weight="700" fill="#0f766e">强 P—O 共价键锁死氧原子 · 橄榄石型骨架</text>
      <text x="22" y="82" font-size="11.5" fill="#334155">• 电压 ~3.2 V · 热失控阈值 &gt; 500 ℃ 极安全</text>
      <text x="22" y="106" font-size="11.5" fill="#334155">• 不含稀缺钴、成本低、寿命 3000+ 循环</text>
      <text x="22" y="130" font-size="11.5" fill="#b45309">• 短板：一维通道导致低温锂扩散变慢</text>

      <rect x="8" y="178" width="324" height="160" rx="14" fill="#eff6ff" stroke="#93c5fd" stroke-width="1.5"/>
      <text x="22" y="204" font-size="13.5" font-weight="800" fill="#1e3a8a">三元锂（NCM · 镍钴锰）</text>
      <text x="22" y="226" font-size="11.5" font-weight="700" fill="#1d4ed8">二维层状结构 · 高电压 ~3.7 V 高能量密度</text>
      <text x="22" y="252" font-size="11.5" fill="#334155">• Ni 提容量 · Co 稳层状结构 · Mn 降成本稳安全</text>
      <text x="22" y="276" font-size="11.5" fill="#334155">• 低温放电与快充动力学明显优于 LFP</text>
      <text x="22" y="300" font-size="11.5" fill="#b91c1c">• 短板：高温易晶格释氧，依赖严密温控系统</text>
    </svg>
  </div>
  <div class="ig-cap">图 2：从晶体结构到日常体验——为什么磷酸铁锂主打安全长寿，三元锂主打高续航抗低温</div>
</figure>

<h2>四、为什么冬天充不进电、过充会起火？SEI 膜、锂枝晶与热失控</h2>
<p>电池用久了掉电快、冬天充电变慢、劣质充电器导致鼓包，全都能用<strong>化学反应速率与界面电化学</strong>精准解释：</p>
<ol>
  <li><strong>SEI 膜（固体电解质界面膜）</strong>：新电池首次充电时，少量电解液在石墨负极表面还原分解，形成一层纳米级钝化膜——它<strong>允许 <code>Li⁺</code> 通过但阻止电子继续分解电解液</strong>，是电池能稳定循环上千次的“隐形防弹衣”。</li>
  <li><strong>锂枝晶（Lithium Dendrite）——快充与低温的头号杀手</strong>：低温下 <code>Li⁺</code> 扩散与嵌入石墨的速率骤降。如果此时强行大电流快充，来不及钻进石墨层间的 <code>Li⁺</code> 就会在负极表面直接得电子还原成金属锂（<code>Li⁺ + e⁻ = Li</code>），像冰凌一样越长越尖，形成<strong>锂枝晶</strong>。一旦刺穿十几微米厚的隔膜，正负极直接短接，瞬间放出巨量焦耳热。</li>
  <li><strong>热失控链式反应</strong>：温度冲过 <code>90–120 ℃</code> 时 SEI 膜分解放热 → 负极与电解液剧烈反应 → 隔膜熔融扩大短路 → 正极晶格释出氧气助燃电解液。这就是为什么电动车冬天快充前会先耗电把电池包“预热到 20–30 ℃”，以及为什么下一代技术都在死磕<strong>固态电池</strong>（用不可燃固态电解质阻断枝晶与燃烧）。</li>
</ol>

<section class="ig-appendix">
  <h2>五、高二电化学大题速查手账（电池题四步通解）</h2>
  <ul>
    <li><strong>① 判装置类型</strong>：有外接电源/标明“充电” → 电解池（阳氧阴还）；无外接电源/标明“放电、工作” → 原电池（负氧正还）。</li>
    <li><strong>② 判电极与流向</strong>：看化合价升降或电子流向定氧化/还原极；记住「电子绝不下水（只走导线），离子绝不上岸（只走电解质）」。</li>
    <li><strong>③ 写电极反应式</strong>：按「变价物质 → 配电子数 → 看介质（酸性补 <code>H⁺</code>、碱性补 <code>OH⁻</code>、非水锂电直接配 <code>Li⁺</code>）→ 补 <code>H₂O</code> 验氧守恒」四步落笔。</li>
    <li><strong>④ 算迁移质量与电子守恒</strong>：电路每转移 <code>1 mol e⁻</code>，内电路就必有 <code>1 mol Li⁺</code>（即 <code>7 g</code>）穿过隔膜，正负极质量变化恰好一增一减！</li>
  </ul>
  <p style="margin-bottom:0"><strong>下一步互动体验：</strong>点击下方按钮进入「化学微观动画与有声导读馆 · 第 7 单元」，亲手拖动电量滑块观看手机/电动车电芯充放电剖面动画与专业沉稳配音讲解。</p>
</section>
`;

export async function renderBatteryChemistryArticle(view) {
  return renderEssayArticle(view, {
    slug: 'battery-chemistry',
    shortTitle: '锂离子电池电化学原理',
    orderNo: 7,
    html: ARTICLE_HTML,
    ctaLabel: '🔋 看锂电池有声动画 →',
    ctaRoute: '#/chemistry-anim',
  });
}
