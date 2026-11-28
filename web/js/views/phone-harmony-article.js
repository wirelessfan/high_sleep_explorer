/* 长文专题：高中生与智能手机的和平共处指南（含原创 SVG 插图与 A4 打印排版） */

import { el } from '../ui.js';
import { navigate } from '../router.js';
import { COLUMN, essayBySlug, essayNeighbors, countChars } from '../essays.js';

const ARTICLE_CSS = `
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

const ARTICLE_HTML = `
<header class="ig-hero">
  <div class="ig-kicker">成长与自律 · 亲子共读 · 可打印收藏版</div>
  <h1 class="ig-title">别把手机当敌人，也别让它当老板：高中生与智能手机的和平共处指南</h1>
  <p class="ig-lead">每个时代都有属于自己的诱惑。智能手机不是洪水猛兽，真正决定我们走多远的，是谁握着方向盘：是我们在用手机，还是算法在用我们。</p>
</header>

<h2>一、先说一句公道话：停不下来，真的不是因为你「意志力差」</h2>
<p>先给每位正和手机较劲的同学说句公道话：<strong>拿起手机放不下，十有八九不是你人品不行或意志力差，而是你在用肉身单挑一套工业级注意力系统。</strong></p>
<p>其实每一代人都有自己的“时间黑洞”。80 后躲在被窝打手电看金庸、泡街机厅；90 后周末钻进网吧、对着贴吧刷到半夜；今天，所有娱乐被全部装进你口袋那块六寸屏幕里——游戏、网文、短视频、15 秒短剧、种草购物，而且<strong>24 小时随掏随看</strong>。</p>
<p>更关键的是，屏幕背后站着最顶尖的工程师和心理学家。无限下拉刷新让人永远好奇下一条；15 秒短剧反转卡在情绪高点；网文总在悬念处断章；游戏匹配算法精准算好连胜与险败，诱惑你“赢一把就睡”。它们本质上是精密的<strong>“随机奖励机器”</strong>。当放学、周末和假期的 80% 被手机吞掉时，不是你懒，而是赤手空拳和千亿级算法硬碰硬。</p>
<p>同时，也请替爸妈和老师想一秒。他们像“安检员”一样盯手机，往往不是讨厌你开心，而是眼看高中三年最珍贵的成长期被碎片流抽走，心里着急却不知怎么帮。两边因此陷入死胡同：<strong>全限会激起逆反，不管又彻底失控。</strong>既然硬碰硬都累，不如换一套不对抗的新玩法。</p>

<h2>二、算清两笔账：「时间账」与「多巴胺账」</h2>
<p>要想从手机手里夺回方向盘，不需要背一大堆大道理，只要一起算清两笔账就够了。</p>
<p>第一笔是<strong>「多巴胺账」</strong>。大脑分泌的多巴胺分两种，一种叫<strong>廉价多巴胺</strong>：刷短视频、连看短剧、漫无目的地逛好物、无脑滑信息流。它的特点是零门槛、三秒上头，但退潮极快——刷完一两个小时抬起头，眼睛发酸、脑子发懵、心里反而空落落的，还会把你原本就不多的专注力透支干净。另一种叫<strong>高阶多巴胺</strong>：自己死磕出一道卡壳半小时的数学压轴题、在球场上打到大汗淋漓、用画笔或琴键完成一段作品、在互动实验室里亲手调出一次共振曲线。它启动头十分钟有点费劲，但一旦跨过门槛进入心流，那种踏实、有后劲的爽感能让你高兴好几天。</p>
<p>第二笔是<strong>「时间账」</strong>。高中生每周真正能自己说了算的课余和周末黄金时间，满打满算也就 <code>25–30</code> 小时。如果其中 80% 都交给碎片屏幕，一年悄悄流走的就是 <strong><code>1000+</code> 小时</strong>。反过来想，你根本不需要把手机变成零——只要把这被吞掉的时间拿回一半，一年多出五百多个小时，已经足够把一门弱科拉到班级前列，或者稳稳练出一项让身边人刮目相看的真本事。</p>

<figure class="ig-fig">
  <div class="fig-wide">
    <svg viewBox="0 0 700 228" role="img" aria-label="廉价多巴胺与高阶多巴胺能量曲线对比图">
      <rect x="12" y="12" width="326" height="204" rx="14" fill="#fff7ed" stroke="#fed7aa" stroke-width="1.5"/>
      <text x="28" y="38" font-size="14" font-weight="800" fill="#9a3412">廉价多巴胺：刷屏过山车</text>
      <text x="28" y="57" font-size="11.5" fill="#c2410c">3 秒上头 → 越刷越累 → 退潮空虚</text>
      <line x1="32" y1="146" x2="320" y2="146" stroke="#fdba74" stroke-width="1.2" stroke-dasharray="4 4"/>
      <path d="M38 136 L60 76 L84 130 L110 88 L138 136 L168 104 L200 142 L234 118 L270 148 L310 154" fill="none" stroke="#ea580c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="60" cy="76" r="4" fill="#ea580c"/>
      <circle cx="310" cy="154" r="4" fill="#9a3412"/>
      <text x="68" y="79" font-size="10.5" font-weight="700" fill="#ea580c">3秒上头</text>
      <text x="256" y="139" font-size="10.5" font-weight="700" fill="#9a3412">事后发虚</text>
      <text x="28" y="179" font-size="11.5" fill="#57534e">特点：零门槛、随机刺激、透支专注力</text>
      <text x="28" y="199" font-size="11" font-weight="700" fill="#c2410c">典型：无止境短视频 / 爽文连刷 / 赌气连排</text>

      <rect x="362" y="12" width="326" height="204" rx="14" fill="#f0fdfa" stroke="#99f6e4" stroke-width="1.5"/>
      <text x="378" y="38" font-size="14" font-weight="800" fill="#115e59">高阶多巴胺：心流阶梯</text>
      <text x="378" y="57" font-size="11.5" fill="#0f766e">10 分钟启动 → 稳步攀升 → 踏实回甘</text>
      <line x1="382" y1="146" x2="670" y2="146" stroke="#5eead4" stroke-width="1.2" stroke-dasharray="4 4"/>
      <path d="M388 144 Q418 146 442 134 T506 114 T578 94 T658 76" fill="none" stroke="#0d9488" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="424" cy="141" r="4" fill="#0f766e"/>
      <circle cx="658" cy="76" r="4.2" fill="#0d9488"/>
      <text x="392" y="126" font-size="10.5" font-weight="700" fill="#0f766e">10分钟启动</text>
      <text x="588" y="106" font-size="10.5" font-weight="700" fill="#0d9488">越做越踏实</text>
      <text x="378" y="179" font-size="11.5" fill="#334155">特点：微有阻力、进入心流后自带后劲</text>
      <text x="378" y="199" font-size="11" font-weight="700" fill="#0f766e">典型：攻克难题 / 球场流汗 / 动手做实验</text>

      <circle cx="350" cy="114" r="15" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
      <text x="350" y="118" text-anchor="middle" font-size="11" font-weight="900" fill="#475569">VS</text>
    </svg>
  </div>
  <div class="fig-narrow">
    <svg viewBox="0 0 340 400" role="img" aria-label="廉价多巴胺与高阶多巴胺能量曲线对比图（竖排）">
      <rect x="8" y="8" width="324" height="182" rx="14" fill="#fff7ed" stroke="#fed7aa" stroke-width="1.5"/>
      <text x="24" y="34" font-size="13.5" font-weight="800" fill="#9a3412">廉价多巴胺：刷屏过山车</text>
      <text x="24" y="52" font-size="11" fill="#c2410c">3 秒上头 → 越刷越累 → 退潮空虚</text>
      <line x1="24" y1="132" x2="316" y2="132" stroke="#fdba74" stroke-width="1.2" stroke-dasharray="4 4"/>
      <path d="M32 124 L56 72 L82 118 L108 84 L136 124 L166 96 L198 130 L232 110 L268 136 L304 142" fill="none" stroke="#ea580c" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="56" cy="72" r="3.8" fill="#ea580c"/>
      <circle cx="304" cy="142" r="3.8" fill="#9a3412"/>
      <text x="64" y="75" font-size="10.5" font-weight="700" fill="#ea580c">3秒上头</text>
      <text x="252" y="126" font-size="10.5" font-weight="700" fill="#9a3412">事后发虚</text>
      <text x="24" y="160" font-size="11.5" fill="#57534e">特点：零门槛、随机刺激、透支专注力</text>
      <text x="24" y="179" font-size="11" font-weight="700" fill="#c2410c">典型：无止境短视频 / 爽文连刷 / 赌气连排</text>

      <rect x="8" y="210" width="324" height="182" rx="14" fill="#f0fdfa" stroke="#99f6e4" stroke-width="1.5"/>
      <text x="24" y="236" font-size="13.5" font-weight="800" fill="#115e59">高阶多巴胺：心流阶梯</text>
      <text x="24" y="254" font-size="11" fill="#0f766e">10 分钟启动 → 稳步攀升 → 踏实回甘</text>
      <line x1="24" y1="334" x2="316" y2="334" stroke="#5eead4" stroke-width="1.2" stroke-dasharray="4 4"/>
      <path d="M32 332 Q64 334 90 322 T158 304 T230 286 T304 270" fill="none" stroke="#0d9488" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="68" cy="330" r="3.8" fill="#0f766e"/>
      <circle cx="304" cy="270" r="4" fill="#0d9488"/>
      <text x="36" y="314" font-size="10.5" font-weight="700" fill="#0f766e">10分钟启动</text>
      <text x="236" y="298" font-size="10.5" font-weight="700" fill="#0d9488">越做越踏实</text>
      <text x="24" y="362" font-size="11.5" fill="#334155">特点：微有阻力、进入心流后自带后劲</text>
      <text x="24" y="381" font-size="11" font-weight="700" fill="#0f766e">典型：攻克难题 / 球场流汗 / 动手做实验</text>

      <circle cx="170" cy="200" r="13" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
      <text x="170" y="204" text-anchor="middle" font-size="10" font-weight="900" fill="#475569">VS</text>
    </svg>
  </div>
  <div class="ig-cap">图 1：同样是大脑给的奖励，刷屏带来的是“过山车式空虚”，心流带来的是“阶梯式踏实”</div>
</figure>

<h2>三、从「斗智斗勇」到「结盟合伙」：给手机分好三个工位</h2>
<p>过去处理手机问题，要么一刀切没收，要么完全不管，结果都不理想——手机本身是中性的，决定它帮倒忙还是帮大忙的，是它站在哪个<strong>“工位”</strong>上。与其人跟人“斗智斗勇”，不如结盟合伙，把管理对象换成<strong>场景与工位</strong>：</p>
<ul>
  <li><strong>🟢 工具工位（超级学习助理）</strong>：查词典、拍录错题、逛网站的数理互动实验室拉动参数、定番茄钟、和同学讨论题目。在这里手机是你的外挂大脑，口诀只有一句：<strong>带着明确目的打开，办完事就干脆合上</strong>。</li>
  <li><strong>🟡 甜点工位（定时游乐场）</strong>：打两局游戏、追几章小说、刷一会儿短视频和短剧、逛逛好物，本就是青春里正当的放松，不是“违禁品”。把它们放进<strong>“饭后甜点”</strong>的位置：先吃学习运动这些正餐，再按约定坦荡享用，反而比偷偷刷爽十倍！</li>
  <li><strong>🔴 黑洞工位（三个高危失控点）</strong>：真正偷走成绩和睡眠的，往往不是那 20 分钟游戏，而是三个高危瞬间：<strong>① 写作业时手机放手边亮屏；② 一遇难题就下意识解锁逃避；③ 睡前关灯躺床上“再刷五分钟”。</strong>90% 的失控都发生在这里——对黑洞别考验人性，物理隔离最省力。</li>
</ul>

<figure class="ig-fig">
  <div class="fig-wide">
    <svg viewBox="0 0 700 210" role="img" aria-label="手机的三个工位光谱图">
      <rect x="12" y="14" width="214" height="182" rx="14" fill="#f0fdf4" stroke="#86efac" stroke-width="1.5"/>
      <rect x="26" y="28" width="76" height="22" rx="11" fill="#dcfce7"/>
      <text x="64" y="43" text-anchor="middle" font-size="11.5" font-weight="800" fill="#166534">工具工位</text>
      <text x="26" y="72" font-size="14" font-weight="800" fill="#14532d">超级学习助理</text>
      <text x="26" y="96" font-size="12" fill="#334155">• 查词典、整理错题本</text>
      <text x="26" y="118" font-size="12" fill="#334155">• 逛数理互动实验室</text>
      <text x="26" y="140" font-size="12" fill="#334155">• 定番茄钟、讨论题目</text>
      <rect x="24" y="156" width="190" height="28" rx="8" fill="#ffffff" stroke="#bbf7d0"/>
      <text x="119" y="174" text-anchor="middle" font-size="11" font-weight="700" fill="#15803d">口诀：带着目的开，办完就合上</text>

      <rect x="243" y="14" width="214" height="182" rx="14" fill="#fffbeb" stroke="#fcd34d" stroke-width="1.5"/>
      <rect x="257" y="28" width="76" height="22" rx="11" fill="#fef3c7"/>
      <text x="295" y="43" text-anchor="middle" font-size="11.5" font-weight="800" fill="#92400e">甜点工位</text>
      <text x="257" y="72" font-size="14" font-weight="800" fill="#78350f">定时游乐场</text>
      <text x="257" y="96" font-size="12" fill="#475569">• 游戏、网文、短视频</text>
      <text x="257" y="118" font-size="12" fill="#475569">• 追番、短剧、逛好物</text>
      <text x="257" y="140" font-size="12" fill="#475569">• 正餐后的坦荡放松</text>
      <rect x="255" y="156" width="190" height="28" rx="8" fill="#ffffff" stroke="#fde68a"/>
      <text x="350" y="174" text-anchor="middle" font-size="11" font-weight="700" fill="#b45309">口诀：先吃正餐，再按约定享用</text>

      <rect x="474" y="14" width="214" height="182" rx="14" fill="#fef2f2" stroke="#fca5a5" stroke-width="1.5"/>
      <rect x="488" y="28" width="76" height="22" rx="11" fill="#fee2e2"/>
      <text x="526" y="43" text-anchor="middle" font-size="11.5" font-weight="800" fill="#991b1b">黑洞工位</text>
      <text x="488" y="72" font-size="14" font-weight="800" fill="#7f1d1d">三个高危失控点</text>
      <text x="488" y="96" font-size="12" fill="#475569">• 写作业时放手边亮屏</text>
      <text x="488" y="118" font-size="12" fill="#475569">• 一卡壳就解锁逃避</text>
      <text x="488" y="140" font-size="12" fill="#475569">• 关灯躺床「再刷五分钟」</text>
      <rect x="486" y="156" width="190" height="28" rx="8" fill="#ffffff" stroke="#fecaca"/>
      <text x="581" y="174" text-anchor="middle" font-size="11" font-weight="700" fill="#b91c1c">口诀：绝不靠近，物理隔离最省力</text>
    </svg>
  </div>
  <div class="fig-narrow">
    <svg viewBox="0 0 340 440" role="img" aria-label="手机的三个工位光谱图（竖排）">
      <rect x="8" y="8" width="324" height="134" rx="14" fill="#f0fdf4" stroke="#86efac" stroke-width="1.5"/>
      <rect x="22" y="20" width="74" height="22" rx="11" fill="#dcfce7"/>
      <text x="59" y="35" text-anchor="middle" font-size="11.5" font-weight="800" fill="#166534">工具工位</text>
      <text x="106" y="36" font-size="14" font-weight="800" fill="#14532d">超级学习助理</text>
      <text x="22" y="64" font-size="12" fill="#334155">• 查词典、录错题、逛数理互动实验室</text>
      <text x="22" y="86" font-size="12" fill="#334155">• 定番茄钟、和同学讨论解题思路</text>
      <rect x="22" y="102" width="296" height="26" rx="8" fill="#ffffff" stroke="#bbf7d0"/>
      <text x="170" y="119" text-anchor="middle" font-size="11" font-weight="700" fill="#15803d">口诀：带着明确目的开，办完事就合上</text>

      <rect x="8" y="153" width="324" height="134" rx="14" fill="#fffbeb" stroke="#fcd34d" stroke-width="1.5"/>
      <rect x="22" y="165" width="74" height="22" rx="11" fill="#fef3c7"/>
      <text x="59" y="180" text-anchor="middle" font-size="11.5" font-weight="800" fill="#92400e">甜点工位</text>
      <text x="106" y="181" font-size="14" font-weight="800" fill="#78350f">定时游乐场</text>
      <text x="22" y="209" font-size="12" fill="#475569">• 游戏、网文、短视频、短剧与逛好物</text>
      <text x="22" y="231" font-size="12" fill="#475569">• 完成正餐后，在约定时间坦荡放松</text>
      <rect x="22" y="247" width="296" height="26" rx="8" fill="#ffffff" stroke="#fde68a"/>
      <text x="170" y="264" text-anchor="middle" font-size="11" font-weight="700" fill="#b45309">口诀：先吃正餐，再按约定享用甜点</text>

      <rect x="8" y="298" width="324" height="134" rx="14" fill="#fef2f2" stroke="#fca5a5" stroke-width="1.5"/>
      <rect x="22" y="310" width="74" height="22" rx="11" fill="#fee2e2"/>
      <text x="59" y="325" text-anchor="middle" font-size="11.5" font-weight="800" fill="#991b1b">黑洞工位</text>
      <text x="106" y="326" font-size="14" font-weight="800" fill="#7f1d1d">三个高危失控点</text>
      <text x="22" y="354" font-size="12" fill="#475569">• 写作业放手边亮屏、遇难题下意识逃避</text>
      <text x="22" y="376" font-size="12" fill="#475569">• 睡前关灯躺床上「再刷五分钟」</text>
      <rect x="22" y="392" width="296" height="26" rx="8" fill="#ffffff" stroke="#fecaca"/>
      <text x="170" y="409" text-anchor="middle" font-size="11" font-weight="700" fill="#b91c1c">口诀：绝不靠近，物理隔离最省力</text>
    </svg>
  </div>
  <div class="ig-cap">图 2：把“管人”变成“管工位”——让好用的工具留下来，把失控的黑洞挡在三米之外</div>
</figure>

<h2>四、五个「好玩又管用」的控机小机关：用设计赢过诱惑</h2>
<p>靠咬牙硬扛的自律最多撑三天，聪明的玩家靠的是<strong>“机关设计”</strong>——让好习惯顺手，让坏习惯多出门槛。下面五个小机关像游戏装备一样好玩，今晚就能试：</p>
<ol>
  <li><strong>机关 1：「手机停机坪」与 3 米结界</strong><br>心理学研究发现，哪怕手机反扣在书桌角上完全不响，只要在视野之内，你的大脑就会自动划走约 15% 的后台带宽去偷偷惦记它。放学回家进书房前，直接在客厅充电座或门外书架设一个固定的<strong>“停机坪”</strong>——手机停在离书桌至少 3 米远的地方，写作业时不带进学习区。想用工具查资料？起身走过去查完再回来，这 3 米结界能替你挡掉九成无意识解锁。</li>
  <li><strong>机关 2：给手机“卸妆”</strong><br>算法之所以迷人，一半功劳归功于高饱和度色彩和红扑扑的数字角标。花两分钟做三件事：把所有娱乐 App 统一拖进第二屏的<strong>“甜点盒”</strong>文件夹，首屏只留工具；把通知小红点全关掉（只留家人来电）；写作业或想少刷屏时，打开系统自带的<strong>“灰度模式 / 专注模式”</strong>——彩色短视频秒变黑白默片，吸引力瞬间掉一半，你会惊讶地发现手机突然没那么好玩了。</li>
  <li><strong>机关 3：自己当策划——「先赚代币，再开甜点」</strong><br>不要把玩手机当成负罪感来源，干脆给自己设计一套正向兑换表：每专注学习 <code>45 分钟</code>、或者重做清零 <code>3 道错题</code>、或者出门运动 <code>30 分钟</code>，就为自己赚到 <code>15–20 分钟</code>的<strong>“光明正大畅玩券”</strong>。用代币换来的时间玩游戏、看小说，心里特别舒坦，玩完也不慌——你不是被偷走了时间，而是自己花“工资”买了快乐。</li>
  <li><strong>机关 4：「反断章闹钟」</strong><br>最容易刹不住车的两个时刻，一是刚输了一局不服气，二是小说和短剧正好停在“明天揭晓真相”。开玩前先定一个温柔铃声的倒计时，同时给自己立一条很酷的规矩：<strong>绝不在输掉的那一局立刻点“再来一局”，也绝不在悬念正浓的断章处点下一集</strong>；如果这局正好到了尾声，就趁着刚刚赢完的痛快劲儿体面收手，把“说停就停”变成自己最酷的掌控感。</li>
  <li><strong>机关 5：睡前 30 分钟「停机坪过夜」</strong><br>被窝里的蓝光会骗过视神经，让大脑误以为现在还是大中午，直接推迟褪黑素分泌。把睡前半小时定为手机“回机库过夜”的时间，改用纸质闲书、轻音乐或者闭眼复盘今天开心的小事收尾——第二天早上醒来脑子清亮的感觉，比多刷半小时短剧值钱太多。</li>
</ol>

<div class="ig-box">
  <h3>今天放学就能试的「1 分钟启动动作」</h3>
  <p style="margin-bottom:0">不需要一次做到满分！今晚回家只做一件事：选一个客厅或玄关的插座当作<strong>「手机停机坪」</strong>，把娱乐 App 全部收进第二屏，然后安心去吃第一顿“学习正餐”。先跑通一天，明天再加第二个机关。</p>
</div>

<h2>五、把省下来的时间，投进真正让你发光的事</h2>
<p>最后还有一个底层真相：<strong>大脑极度讨厌真空。</strong>如果只是把手机拿走，却不把多出来的时间填上真正好玩的事，无聊感很快就会推着你重新扑回屏幕。真正能把智能手机自动挤到二线的，从来不是苦大仇深的“戒断”，而是你亲手建立的一份<strong>「离线快乐清单」</strong>——约朋友下楼打半小时球、周末进厨房学做一道拿手菜、逛一逛这里的物理和数学互动实验室把一条曲线调到完美、翻开一本一旦读进去就停不下来的好书、摸摸吉他或画两张随手涂鸦，甚至只是和家人好好聊一场天。</p>

<section class="ig-appendix">
  <h2>写给同学，也写给爸爸妈妈的「三句和平公约」</h2>
  <p>好关系从来不是互相盯防，而是站在同一战线对抗算法的诱惑。建议周末花五分钟，一起念一遍并签下这三句话：</p>
  <ul>
    <li><strong>同学的承诺：</strong>我做自己时间的主人。学习期间手机停在书桌 3 米外；用完工具立刻合上，先赚“正餐代币”再拆“甜点盒”；闹钟响起时体面收手，睡前 30 分钟让手机回机库过夜。</li>
    <li><strong>家长的承诺：</strong>不做突然袭检查岗的“安检员”，不在孩子遵守约定的“甜点时间”里泼冷水；尊重孩子赚来的正当放松，也愿意把自己的手机同样放上客厅停机坪，做第一任示范队友。</li>
    <li><strong>超时的温柔复盘：</strong>万一哪天真的不小心刷超了，不翻旧账、不贴标签、不顺手没收——周末花 10 分钟一起看看是哪个黑洞工位出了漏洞，然后像修游戏 Bug 一样一起把机关调得更好用。</li>
  </ul>

  <figure class="ig-fig">
    <div class="fig-wide">
      <svg viewBox="0 0 700 212" role="img" aria-label="高中生手机和平共处随身手账卡">
        <rect x="12" y="14" width="214" height="184" rx="12" fill="#ffffff" stroke="#bfdbfe" stroke-width="1.5"/>
        <text x="119" y="39" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1e3a8a">① 停机坪与三色规则</text>
        <line x1="26" y1="50" x2="212" y2="50" stroke="#e2e8f0" stroke-width="1.2"/>
        <text x="26" y="74" font-size="11.5" fill="#334155">学习停机坪：离书桌 ≥ 3 米</text>
        <text x="26" y="96" font-size="11.5" fill="#334155">睡前停机坪：睡前 30 分钟入库</text>
        <text x="26" y="122" font-size="11.5" font-weight="700" fill="#15803d">● 工具：用完即合不留恋</text>
        <text x="26" y="146" font-size="11.5" font-weight="700" fill="#b45309">● 甜点：凭币开盒不心虚</text>
        <text x="26" y="170" font-size="11.5" font-weight="700" fill="#b91c1c">● 黑洞：书桌与被窝零容忍</text>

        <rect x="243" y="14" width="214" height="184" rx="12" fill="#ffffff" stroke="#fde68a" stroke-width="1.5"/>
        <text x="350" y="39" text-anchor="middle" font-size="13.5" font-weight="800" fill="#92400e">② 正餐 → 甜点兑换表</text>
        <line x1="257" y1="50" x2="443" y2="50" stroke="#f3e8d8" stroke-width="1.2"/>
        <text x="257" y="74" font-size="11.5" fill="#1e293b">专注学习 45 分 → +15 分甜点</text>
        <text x="257" y="98" font-size="11.5" fill="#1e293b">清零 3 道错题 → +15 分甜点</text>
        <text x="257" y="122" font-size="11.5" fill="#1e293b">户外运动 30 分 → +20 分甜点</text>
        <line x1="257" y1="138" x2="443" y2="138" stroke="#f3e8d8" stroke-width="1.2"/>
        <text x="257" y="160" font-size="11" font-weight="700" fill="#b45309">反断章规则：不在败局连开</text>
        <text x="257" y="178" font-size="11" font-weight="700" fill="#b45309">不在悬念断章处点下一集</text>

        <rect x="474" y="14" width="214" height="184" rx="12" fill="#ffffff" stroke="#a7f3d0" stroke-width="1.5"/>
        <text x="581" y="39" text-anchor="middle" font-size="13.5" font-weight="800" fill="#065f46">③ 离线快乐与和平暗号</text>
        <line x1="488" y1="50" x2="674" y2="50" stroke="#d1fae5" stroke-width="1.2"/>
        <text x="488" y="74" font-size="11.5" fill="#334155">离线清单：打球 / 听歌 / 烘焙</text>
        <text x="488" y="98" font-size="11.5" fill="#334155">互动实验 / 读好书 / 找友聊天</text>
        <line x1="488" y1="114" x2="674" y2="114" stroke="#d1fae5" stroke-width="1.2"/>
        <text x="488" y="138" font-size="11.5" font-weight="700" fill="#0f766e">和平暗号：「停机时间到」</text>
        <text x="488" y="160" font-size="11" fill="#475569">不突袭指责，微笑交接停机坪</text>
        <text x="488" y="180" font-size="11" fill="#475569">周末 10 分钟复盘，只调机制</text>
      </svg>
    </div>
    <div class="fig-narrow">
      <svg viewBox="0 0 340 480" role="img" aria-label="高中生手机和平共处随身手账卡（竖排）">
        <rect x="8" y="8" width="324" height="148" rx="12" fill="#ffffff" stroke="#bfdbfe" stroke-width="1.5"/>
        <text x="170" y="32" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1e3a8a">① 停机坪与三色规则</text>
        <line x1="24" y1="42" x2="316" y2="42" stroke="#e2e8f0" stroke-width="1.2"/>
        <text x="24" y="64" font-size="12" fill="#334155">学习停机坪：离书桌 ≥ 3 米 ｜ 睡前 30 分钟入库</text>
        <text x="24" y="88" font-size="12" font-weight="700" fill="#15803d">● 工具工位：带着目的打开，用完立刻合上</text>
        <text x="24" y="112" font-size="12" font-weight="700" fill="#b45309">● 甜点工位：吃完正餐再凭币开盒，坦荡不心虚</text>
        <text x="24" y="136" font-size="12" font-weight="700" fill="#b91c1c">● 黑洞工位：写作业手边、卡壳逃避、被窝零容忍</text>

        <rect x="8" y="168" width="324" height="148" rx="12" fill="#ffffff" stroke="#fde68a" stroke-width="1.5"/>
        <text x="170" y="192" text-anchor="middle" font-size="13.5" font-weight="800" fill="#92400e">② 正餐 → 甜点兑换表</text>
        <line x1="24" y1="202" x2="316" y2="202" stroke="#f3e8d8" stroke-width="1.2"/>
        <text x="24" y="224" font-size="12" fill="#1e293b">专注学习 45 分钟 → 兑换 +15 分钟畅玩券</text>
        <text x="24" y="246" font-size="12" fill="#1e293b">清零 3 道错题 / 户外运动 30 分钟 → +15~20 分</text>
        <line x1="24" y1="262" x2="316" y2="262" stroke="#f3e8d8" stroke-width="1.2"/>
        <text x="24" y="284" font-size="11.5" font-weight="700" fill="#b45309">反断章闹钟：不在败局连开，不在悬念处点下一集</text>
        <text x="24" y="304" font-size="11.5" fill="#64748b">把「说停就停」变成自己最酷的掌控感</text>

        <rect x="8" y="328" width="324" height="144" rx="12" fill="#ffffff" stroke="#a7f3d0" stroke-width="1.5"/>
        <text x="170" y="352" text-anchor="middle" font-size="13.5" font-weight="800" fill="#065f46">③ 离线快乐与和平暗号</text>
        <line x1="24" y1="362" x2="316" y2="362" stroke="#d1fae5" stroke-width="1.2"/>
        <text x="24" y="384" font-size="12" fill="#334155">离线快乐：打球 / 听歌 / 做菜 / 互动实验 / 读闲书</text>
        <line x1="24" y1="400" x2="316" y2="400" stroke="#d1fae5" stroke-width="1.2"/>
        <text x="24" y="424" font-size="12" font-weight="700" fill="#0f766e">家庭和平暗号：「停机时间到」</text>
        <text x="24" y="448" font-size="11.5" fill="#475569">不突袭指责、不翻旧账；周末 10 分钟一起调机制</text>
      </svg>
    </div>
    <div class="ig-cap">图 3：高中生「手机和平共处」随身手账卡（点击右上角打印成 A4，可直接贴在书桌前）</div>
  </figure>

  <p style="margin-bottom:0"><strong>最后想送给你的一句话：</strong>手机是这个时代最厉害的工具，也是最考验人心的玩具，但它永远只是你的配角，你才是整段高中生活的主角。愿你握紧属于自己的方向盘，把手机变成帮你探索广阔世界的翅膀，而不是困住青春的笼子。</p>
</section>
`;

export async function renderPhoneHarmonyArticle(view) {
  const slug = 'phone-harmony';
  const essay = essayBySlug(slug) || {};
  const { prev, next } = essayNeighbors(slug);
  const chars = countChars(ARTICLE_HTML);
  const minutes = Math.max(1, Math.round(chars / 380));
  const figCount = (ARTICLE_HTML.match(/class="ig-fig"/g) || []).length;

  const root = el('div', { class: 'ig-wrap' });
  const st = document.createElement('style');
  st.textContent = ARTICLE_CSS;
  root.appendChild(st);

  root.appendChild(el('div', { class: 'topbar ig-noprint' }, [
    el('button', { class: 'back', text: '‹', onclick: () => navigate(COLUMN.route) }),
    el('div', { style: 'flex:1;min-width:0' }, [
      el('h1', { text: '与智能手机和平共处' }),
      el('div', { class: 'sub', text: '带插图 · 支持一键打印或另存为 PDF' }),
    ]),
    el('button', { class: 'btn sm', text: '🖨️ 打印', onclick: () => window.print() }),
  ]));

  root.appendChild(el('div', { class: 'ig-crumb ig-noprint' }, [
    el('a', { href: COLUMN.route, text: '📖 学习心得体会' }),
    el('span', { text: '›' }),
    el('b', { text: '第 2 篇' }),
  ]));

  root.appendChild(el('div', { class: 'ig-meta ig-noprint' }, [
    el('span', { text: essay.date || '' }),
    el('span', { class: 'sep' }),
    el('span', { text: `约 ${chars} 字 · 阅读 ${minutes} 分钟` }),
    el('span', { class: 'sep' }),
    el('span', { text: `${(essay.sections || []).length} 个章节 · ${figCount} 张原创插图` }),
  ]));

  const doc = el('article', { class: 'ig-doc', html: ARTICLE_HTML });

  /* 目录：从正文的 h2 自动生成锚点，标题用短文案，点一下跳过去 */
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
    el('button', { class: 'btn sm ghost', text: '🧪 去逛互动实验室', onclick: () => navigate('#/experiments') }),
    el('button', { class: 'btn sm', text: '📝 留一段共读感想 →', onclick: () => navigate('#/feedback') }),
  ]));

  /* 阅读进度条：贴在视口顶部，打印时自动隐藏 */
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
