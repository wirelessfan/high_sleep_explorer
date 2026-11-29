/* 长文专题：星空下的凡人：既然注定平凡，为何还要奋斗？（含原创 SVG 插图与 A4 打印排版） */

import { renderEssayArticle } from './essay-shell.js';

const ARTICLE_HTML = `
<header class="ig-hero">
  <div class="ig-kicker">价值思考与自我定位 · 亲子共读 · 可打印收藏版</div>
  <h1 class="ig-title">星空下的凡人：既然注定平凡，为何还要奋斗？</h1>
  <p class="ig-lead">天才就像是夜空中的灯塔，而普通人是广袤的海洋。海洋存在的意义，从来不是仰望灯塔——海洋有自己的潮汐、自己的生态，和自己的波澜壮阔。</p>
</header>

<p>当你抬头仰望星空，或者低头刷着社交媒体上那些年少成名的天才、身价过亿的精英时，一种深深的无力感往往会袭来：人作为一个个体，实在太渺小了。人外有人，山外有山。</p>
<p>于是，一个极其自然且极具逻辑的推论诞生了：既然我大概率永远也达不到金字塔的顶端，既然大部分人的命运终究是平凡甚至卑微的，那为何还要发奋图强？把改变世界这种大麻烦留给真正的天才去解决不就行了吗？我干脆“躺平”，做点简单的工作了此一生，有什么错？</p>
<p>这是一个非常深刻的存在主义叩问。要回答它，我们需要重新审视“天才与凡人”的关系，重新定义什么是“推动社会”，以及重新理解“奋斗”的本质。</p>

<h2>一、巨轮与微光：社会究竟是谁推动的？</h2>
<p>很多人有一种错觉，认为人类历史是由几个名字闪耀的天才（如牛顿、爱因斯坦、图灵、乔布斯）串联起来的。这种“英雄史观”极具迷惑性。</p>
<p>如果把人类文明比作一枚探索宇宙的火箭：<strong>天才，是这枚火箭的“导航仪”和“图纸设计者”。</strong>他们指出了方向，打破了认知的上限。但是，图纸并不能自己飞上天。</p>
<p>一枚火箭的升空，需要冶金工人历经千万次实验炼出耐高温的合金，需要程序员写出不出 Bug 的底层控制代码，需要后勤人员确保每一颗螺丝钉的合格。<strong>是千千万万个在各自岗位上发奋图强的“凡人”，构成了这枚火箭的引擎、燃料和外壳。</strong></p>
<p>如果没有无数个普通医务工作者、实验室里的“搬砖”研究员，青霉素的发明就只能停留在图纸上；如果没有无数个默默无闻的工程师将复杂的量子力学转化为半导体工艺，图灵和冯·诺依曼的计算机理论就永远无法变成你手中的智能手机。</p>
<div class="ig-quote">社会究竟是什么推动的？天才决定了人类文明的“天花板”，但正是无数个发奋图强的普通人，托起了人类文明的“底盘”。我们不该妄自菲薄，因为没有底盘，天花板只会砸在地上。</div>

<figure class="ig-fig">
  <div class="fig-wide">
    <svg viewBox="0 0 700 212" role="img" aria-label="人类文明火箭分解图：天才导航仪与凡人引擎底盘">
      <rect x="12" y="12" width="676" height="188" rx="14" fill="#0f172a"/>
      <!-- 星空点缀 -->
      <circle cx="56" cy="42" r="1.6" fill="#e2e8f0" opacity=".7"/>
      <circle cx="118" cy="158" r="1.4" fill="#93c5fd" opacity=".7"/>
      <circle cx="194" cy="36" r="1.8" fill="#fde68a" opacity=".8"/>
      <circle cx="540" cy="46" r="1.5" fill="#e2e8f0" opacity=".7"/>
      <circle cx="628" cy="144" r="1.8" fill="#93c5fd" opacity=".7"/>
      <circle cx="658" cy="54" r="1.3" fill="#fde68a" opacity=".8"/>

      <text x="34" y="40" font-size="14" font-weight="800" fill="#f8fafc">人类文明火箭：没有底盘，天花板只会砸在地上</text>

      <!-- 横向火箭结构 -->
      <!-- 尾焰 -->
      <path d="M96 112 L52 98 L68 112 L48 126 Z" fill="#f97316"/>
      <path d="M96 112 L68 104 L76 112 L66 120 Z" fill="#fde047"/>

      <!-- 引擎与外壳（凡人） -->
      <rect x="98" y="84" width="320" height="56" rx="10" fill="#1e3a8a" stroke="#60a5fa" stroke-width="1.6"/>
      <text x="258" y="108" text-anchor="middle" font-size="13.5" font-weight="800" fill="#ffffff">引擎 · 燃料 · 耐高温外壳（无数凡人）</text>
      <text x="258" y="127" text-anchor="middle" font-size="11" fill="#bfdbfe">冶金工人 / 程序员 / 医护 / 工程师 · 托起文明底盘</text>

      <!-- 导航仪箭头（天才） -->
      <polygon points="424,84 510,112 424,140" fill="#f59e0b" stroke="#fde68a" stroke-width="1.5"/>
      <text x="456" y="116" text-anchor="middle" font-size="11.5" font-weight="900" fill="#451a03">导航</text>

      <!-- 右侧标注 -->
      <rect x="526" y="68" width="146" height="90" rx="10" fill="#1e293b" stroke="#475569"/>
      <text x="538" y="92" font-size="11.5" font-weight="800" fill="#fcd34d">★ 天才决定天花板</text>
      <text x="538" y="110" font-size="10.5" fill="#cbd5e1">设计图纸、指出方向</text>
      <text x="538" y="132" font-size="11.5" font-weight="800" fill="#93c5fd">★ 凡人托起大底盘</text>
      <text x="538" y="150" font-size="10.5" fill="#cbd5e1">把图纸真正送上星空</text>

      <text x="350" y="182" text-anchor="middle" font-size="11.5" fill="#94a3b8">青霉素量产靠普通研究者 · 芯片落地靠无数半导体工程师</text>
    </svg>
  </div>
  <div class="fig-narrow">
    <svg viewBox="0 0 340 280" role="img" aria-label="人类文明火箭分解图（竖排）">
      <rect x="8" y="8" width="324" height="264" rx="14" fill="#0f172a"/>
      <circle cx="42" cy="36" r="1.5" fill="#fde68a"/>
      <circle cx="298" cy="48" r="1.5" fill="#93c5fd"/>
      <circle cx="282" cy="216" r="1.5" fill="#e2e8f0"/>
      <text x="170" y="34" text-anchor="middle" font-size="13" font-weight="800" fill="#f8fafc">人类文明火箭的真实分工</text>

      <polygon points="170,48 214,104 126,104" fill="#f59e0b" stroke="#fde68a" stroke-width="1.5"/>
      <text x="170" y="92" text-anchor="middle" font-size="11.5" font-weight="900" fill="#451a03">天才：导航仪</text>

      <rect x="44" y="110" width="252" height="92" rx="12" fill="#1e3a8a" stroke="#60a5fa" stroke-width="1.5"/>
      <text x="170" y="136" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff">凡人：引擎 · 燃料 · 外壳</text>
      <text x="170" y="158" text-anchor="middle" font-size="11" fill="#bfdbfe">托起文明的底盘，把图纸送上太空</text>
      <text x="170" y="178" text-anchor="middle" font-size="10.5" fill="#e2e8f0">没底盘，天花板只会砸在地上</text>

      <path d="M140 206 L170 238 L200 206 Z" fill="#f97316"/>
      <text x="170" y="258" text-anchor="middle" font-size="11" fill="#94a3b8">每颗合格的螺丝钉都在推动文明升空</text>
    </svg>
  </div>
  <div class="ig-cap">图 1：历史不是几个名字串联的魔术，天才画下航线，凡人造出让火箭冲出大气层的全部推力</div>
</figure>

<h2>二、既然平凡，为何还要奋斗？</h2>
<p>回到个人的微观视角。如果你说：“我不在乎人类文明的火箭，我只在乎我自己，我为什么不能躺平？”</p>
<p>答案是：<strong>你可以躺平，但真正的躺平是有代价的，而发奋图强的目的，早已不再是“改变世界”，而是“保卫自己”。</strong></p>

<h3>1. 奋斗是为了获得“选择权”与“拒绝权”</h3>
<p>在现代社会，即使是做“简单的工作”，生存的下限也是在不断波动的。发奋图强，考一个好学校，学一门硬技能，并不是为了去和马斯克比肩，而是为了在面对恶劣的老板时，有底气说“我不干了”；是为了在亲人需要医疗资源时，不至于因为囊中羞涩而绝望；是为了让你在想做“简单工作”时，是出于<strong>主动的选择</strong>，而不是走投无路的被迫谋生。</p>

<h3>2. 个体尊严的扩容</h3>
<p>人是需要意义感的生物。纯粹的虚无主义（彻底躺平）会在漫长的岁月里反噬人的灵魂，带来深深的抑郁。发奋图强，是在个人的小宇宙里，建立属于自己的秩序。当你用心把一件平凡的事情做到极致（哪怕只是烤好一块面包，写好一段代码），你就在抵抗宇宙的虚无，你就在获得作为一个独立个体的尊严。</p>

<h2>三、为什么要学当下不需要、不喜欢的知识（比如化学）？</h2>
<p>这是很多人对“卷”最反感的地方：我未来明明想做个文案，为什么现在非逼着我学枯燥的化学？这种看似无意义的折磨，到底图什么？</p>
<ul>
  <li><strong>首先，这是在构建你的“底层思维模型”。</strong><br>你以为学化学只是为了背诵“氢氦锂铍硼”，或者配平氧化还原反应吗？当然不是。化学的本质，是教你理解<strong>“涌现（Emergence）”</strong>——两个极其危险的元素（易燃的氢气和助燃的氧气），结合在一起竟然变成了可以灭火的生命之源（水）。化学教给你微观视角的物质重组，教给你量变引起质变的反应过程。当你未来成为一个管理者、一个创作者甚至一个厨师时，这种“不同元素碰撞产生奇妙新事物”的化学思维模型，会在潜意识里帮助你解决复杂问题。</li>
  <li><strong>其次，知识的“滞后变现”与跨界创新的土壤。</strong><br>乔布斯当年在大学里旁听了一门他完全不需要、也看似毫无用处的“美术字排版课”。十年后，当他设计第一台 Mac 电脑时，这门无用的课程让他赋予了电脑极其优美的字体，直接改变了个人电脑的审美史。在人工智能时代，单一技能极易被替代。未来的创新，几乎全部诞生于<strong>“交叉学科”</strong>。你今天学的不喜欢的化学、历史或物理，都是在为你大脑的土壤里埋下各种看似无关的种子。你永远不知道哪两颗种子会在未来的某一天，突然杂交出一朵惊艳的花。</li>
  <li><strong>最后，是对“反人性痛苦”的耐受力训练。</strong><br>克服困难去学习一门你不喜欢但必须掌握的知识，本质上是对大脑前额叶（负责意志力和延迟满足）的举重训练。这种“搞定困难”的能力，是可以迁移到人生任何一个领域的。</li>
</ul>

<h2>四、结语：拒绝内卷，但保持攀登</h2>
<p>我们要区分两个词：<strong>“内卷”</strong>与<strong>“奋斗”</strong>。</p>
<p>“内卷”是几千个人在一个封闭的池子里，为了抢夺同一块骨头，互相倾轧，比拼谁更没有下限。这种卷，确实毫无意义，你完全有权利拒绝，甚至选择战略性的“躺平”来休养生息。</p>
<p>但“奋斗”不是。真正的奋斗，是跳出那个封闭的池子，去广阔的大海里寻找自己的洋流。</p>

<figure class="ig-fig">
  <div class="fig-wide">
    <svg viewBox="0 0 700 205" role="img" aria-label="封闭池塘内卷与广阔大海攀登对比图">
      <rect x="12" y="14" width="286" height="176" rx="14" fill="#fef2f2" stroke="#fca5a5" stroke-width="1.5"/>
      <text x="155" y="40" text-anchor="middle" font-size="14" font-weight="800" fill="#991b1b">❌ 内卷：封闭的小池塘</text>
      <ellipse cx="155" cy="108" rx="108" ry="42" fill="#fee2e2" stroke="#f87171" stroke-dasharray="5 3"/>
      <text x="155" y="102" text-anchor="middle" font-size="12" font-weight="700" fill="#b91c1c">千人挤在同个池子争一根骨头</text>
      <text x="155" y="122" text-anchor="middle" font-size="11" fill="#7f1d1d">互相倾轧消耗 · 毫无意义</text>
      <text x="155" y="174" text-anchor="middle" font-size="11" font-weight="700" fill="#991b1b">有权拒绝，必要时战略性休整</text>

      <path d="M306 102 L348 102" stroke="#0f766e" stroke-width="2.6"/><polygon points="346,96 356,102 346,108" fill="#0f766e"/>
      <text x="328" y="88" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f766e">跳出</text>

      <rect x="362" y="14" width="326" height="176" rx="14" fill="#f0fdfa" stroke="#5eead4" stroke-width="1.5"/>
      <text x="525" y="40" text-anchor="middle" font-size="14" font-weight="800" fill="#115e59">✨ 奋斗：寻找自己的大海与洋流</text>
      <path d="M380 120 Q430 104 480 120 T580 120 T670 120" fill="none" stroke="#0d9488" stroke-width="2.4"/>
      <path d="M380 136 Q430 122 480 136 T580 136 T670 136" fill="none" stroke="#14b8a6" stroke-width="2"/>
      <circle cx="640" cy="72" r="12" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.5"/>
      <text x="640" y="76" text-anchor="middle" font-size="11">🗼</text>
      <text x="498" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f766e">灯塔（天才）照路，海洋自有潮汐</text>
      <text x="525" y="162" text-anchor="middle" font-size="11.5" fill="#334155">保有选择权与拒绝权 · 跨界种子终会开花</text>
      <text x="525" y="179" text-anchor="middle" font-size="11" font-weight="700" fill="#0f766e">微光在自己的夜空里，也依然有资格闪耀</text>
    </svg>
  </div>
  <div class="fig-narrow">
    <svg viewBox="0 0 340 310" role="img" aria-label="内卷与奋斗对比图（竖排）">
      <rect x="8" y="8" width="324" height="122" rx="14" fill="#fef2f2" stroke="#fca5a5" stroke-width="1.5"/>
      <text x="170" y="34" text-anchor="middle" font-size="13.5" font-weight="800" fill="#991b1b">❌ 内卷：封闭的小池塘</text>
      <text x="170" y="64" text-anchor="middle" font-size="12" fill="#b91c1c">千人挤在同个池子抢同一根骨头</text>
      <text x="170" y="88" text-anchor="middle" font-size="11.5" fill="#7f1d1d">无意义的互相倾轧 → 完全有权拒绝</text>
      <text x="170" y="114" text-anchor="middle" font-size="11" fill="#991b1b">（战略性休整不是放弃人生）</text>

      <path d="M170 134 L170 148" stroke="#0f766e" stroke-width="2.4"/><polygon points="165,146 175,146 170,154" fill="#0f766e"/>

      <rect x="8" y="156" width="324" height="144" rx="14" fill="#f0fdfa" stroke="#5eead4" stroke-width="1.5"/>
      <text x="170" y="182" text-anchor="middle" font-size="13.5" font-weight="800" fill="#115e59">✨ 奋斗：去大海寻找自己的洋流</text>
      <path d="M28 214 Q84 198 140 214 T252 214 T312 214" fill="none" stroke="#0d9488" stroke-width="2.2"/>
      <text x="170" y="242" text-anchor="middle" font-size="12" fill="#334155">灯塔是风景，海洋自有波澜壮阔的生态</text>
      <text x="170" y="266" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f766e">保卫选择权与拒绝权 · 打好手里的牌</text>
      <text x="170" y="286" text-anchor="middle" font-size="11" fill="#475569">微光在自己的夜空里，也依然有资格闪耀</text>
    </svg>
  </div>
  <div class="ig-cap">图 2：真正的奋斗不是在封闭池塘里互耗，而是跳出池塘去寻找自己的洋流</div>
</figure>

<section class="ig-appendix">
  <h2>最后送给星空下的你</h2>
  <p>面对真正的天才，我们不需要自卑。天才就像是夜空中的灯塔，而普通人是广袤的海洋。海洋存在的意义，绝对不是为了仰望灯塔。海洋有自己的潮汐，有自己的生态，有自己的波澜壮阔。</p>
  <p style="margin-bottom:0"><strong>你发奋图强，不是为了成为下一个爱因斯坦，而是为了在漫长而平凡的一生中，把上天发给你的这手哪怕只有“3 和 4”的烂牌，打出属于你自己的、最精彩的组合。因为即使是微光，在属于自己的夜空里，也依然有资格闪耀。</strong></p>
</section>
`;

export async function renderMortalsUnderStarsArticle(view) {
  return renderEssayArticle(view, {
    slug: 'mortals-under-stars',
    shortTitle: '星空下的凡人',
    orderNo: 6,
    html: ARTICLE_HTML,
    ctaLabel: '💌 去许愿墙点题',
    ctaRoute: '#/wishes',
  });
}
