/* 长文专题：做时间的朋友——“活到老，学到老”的重解读（含原创 SVG 插图与 A4 打印排版） */

import { renderEssayArticle } from './essay-shell.js';

const ARTICLE_HTML = `
<header class="ig-hero">
  <div class="ig-kicker">脑科学与终身学习 · 亲子共读 · 可打印收藏版</div>
  <h1 class="ig-title">做时间的朋友——“活到老，学到老”的重解读</h1>
  <p class="ig-lead">如果在一生中始终用高中的标准（拼记忆力和刷题）衡量自己，人生注定是一场挫败的下坡路；读懂大脑的说明书，生命的每一个季节都大有可为。</p>
</header>

<p>我们常把“活到老，学到老”挂在嘴边，但很多人对此存在一种极其残酷的误解：认为终身学习，就是要求一个 40 岁的中年人，还要像 17 岁的高中生那样去拼记忆力、拼刷题速度、拼熬夜看书的精力。</p>
<p>一旦发现自己“记不住”了、“反应慢”了，人们就会陷入巨大的年龄焦虑，甚至彻底放弃学习。</p>
<p>这其实是违背生物学规律的。如果把人脑比作一台计算机，它并不是出厂配置就一成不变，而是随着年龄的增长，其“硬件结构”和“底层算法”在不断发生着重塑。不同的人生阶段，大脑有着截然不同的优势与劣势。</p>
<div class="ig-quote">真正的“活到老，学到老”，不是一生都在重复同一种学习模式，而是顺应大脑在不同阶段的发育特征，做出最符合当前认知优势的人生选择。</div>

<figure class="ig-fig">
  <div class="fig-wide">
    <svg viewBox="0 0 700 245" role="img" aria-label="人脑流体智力与晶体智力全生命周期对比曲线">
      <rect x="12" y="12" width="676" height="221" rx="14" fill="#fcfaf5" stroke="#eadfd0" stroke-width="1.5"/>
      <text x="28" y="38" font-size="14" font-weight="800" fill="#1e293b">大脑双智力生命周期曲线：别拿 40 岁的内存去跟 20 岁比算力</text>

      <!-- 坐标网格 -->
      <line x1="62" y1="190" x2="660" y2="190" stroke="#94a3b8" stroke-width="1.4"/>
      <line x1="62" y1="58" x2="62" y2="190" stroke="#94a3b8" stroke-width="1.4"/>
      <line x1="62" y1="124" x2="660" y2="124" stroke="#e2e8f0" stroke-dasharray="4 4"/>

      <!-- 阶段竖线 -->
      <line x1="150" y1="62" x2="150" y2="190" stroke="#f1e6d6" stroke-dasharray="3 3"/>
      <line x1="225" y1="62" x2="225" y2="190" stroke="#f1e6d6" stroke-dasharray="3 3"/>
      <line x1="360" y1="62" x2="360" y2="190" stroke="#f1e6d6" stroke-dasharray="3 3"/>
      <line x1="540" y1="62" x2="540" y2="190" stroke="#f1e6d6" stroke-dasharray="3 3"/>

      <!-- 流体智力曲线 (蓝色，25岁峰值后缓慢下降) -->
      <path d="M68 176 Q135 120 225 76 T310 72 Q420 96 540 132 T654 158" fill="none" stroke="#2563eb" stroke-width="3" stroke-linecap="round"/>
      <circle cx="272" cy="70" r="4.5" fill="#2563eb"/>
      <text x="272" y="60" text-anchor="middle" font-size="11" font-weight="800" fill="#1d4ed8">流体智力峰值（20–35 岁）</text>

      <!-- 晶体智力曲线 (暖橙/青绿，持续积累攀升) -->
      <path d="M68 182 Q170 164 270 138 T450 96 T654 74" fill="none" stroke="#0f766e" stroke-width="3" stroke-linecap="round"/>
      <circle cx="540" cy="84" r="4.5" fill="#0f766e"/>
      <text x="535" y="70" text-anchor="middle" font-size="11" font-weight="800" fill="#0f766e">晶体智力持续登顶（35–60+ 岁）</text>

      <!-- 阶段标尺 -->
      <text x="106" y="208" text-anchor="middle" font-size="11" fill="#475569">0–12 幼年</text>
      <text x="188" y="208" text-anchor="middle" font-size="11" fill="#475569">13–19 青春</text>
      <text x="292" y="208" text-anchor="middle" font-size="11" fill="#1d4ed8" font-weight="700">20–35 青年</text>
      <text x="450" y="208" text-anchor="middle" font-size="11" fill="#0f766e" font-weight="700">35–60 中年</text>
      <text x="600" y="208" text-anchor="middle" font-size="11" fill="#b45309" font-weight="700">60+ 老年</text>

      <rect x="74" y="64" width="122" height="36" rx="8" fill="#ffffff" stroke="#e2e8f0"/>
      <line x1="84" y1="77" x2="104" y2="77" stroke="#2563eb" stroke-width="2.6"/>
      <text x="110" y="81" font-size="10.5" fill="#1e293b">流体智力(算力)</text>
      <line x1="84" y1="92" x2="104" y2="92" stroke="#0f766e" stroke-width="2.6"/>
      <text x="110" y="96" font-size="10.5" fill="#1e293b">晶体智力(经验)</text>
    </svg>
  </div>
  <div class="fig-narrow">
    <svg viewBox="0 0 340 240" role="img" aria-label="人脑流体智力与晶体智力曲线（窄屏）">
      <rect x="8" y="8" width="324" height="224" rx="14" fill="#fcfaf5" stroke="#eadfd0" stroke-width="1.5"/>
      <text x="20" y="32" font-size="12.5" font-weight="800" fill="#1e293b">双智力曲线：算力(蓝) vs 智慧经验(绿)</text>
      <line x1="28" y1="184" x2="316" y2="184" stroke="#94a3b8" stroke-width="1.3"/>
      <line x1="28" y1="54" x2="28" y2="184" stroke="#94a3b8" stroke-width="1.3"/>

      <path d="M32 170 Q76 112 126 78 T166 74 Q220 98 268 134 T312 154" fill="none" stroke="#2563eb" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="146" cy="74" r="4" fill="#2563eb"/>
      <text x="148" y="64" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1d4ed8">流体智力峰值(25岁)</text>

      <path d="M32 178 Q100 158 156 132 T248 92 T312 72" fill="none" stroke="#0f766e" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="268" cy="84" r="4" fill="#0f766e"/>
      <text x="242" y="114" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f766e">晶体智力持续登顶</text>

      <text x="52" y="204" text-anchor="middle" font-size="10" fill="#475569">0–12</text>
      <text x="102" y="204" text-anchor="middle" font-size="10" fill="#475569">13–19</text>
      <text x="160" y="204" text-anchor="middle" font-size="10" fill="#1d4ed8" font-weight="700">20–35</text>
      <text x="228" y="204" text-anchor="middle" font-size="10" fill="#0f766e" font-weight="700">35–60</text>
      <text x="292" y="204" text-anchor="middle" font-size="10" fill="#b45309" font-weight="700">60+</text>
      <text x="170" y="222" text-anchor="middle" font-size="10" fill="#78716c">顺应大脑在不同阶段的优势，做正确的选择</text>
    </svg>
  </div>
  <div class="ig-cap">图 1：25 岁拼的是信息加工速度（流体智力），40 岁以后拼的是跨界连接与模式识别（晶体智力）</div>
</figure>

<h2>一、幼年与童年（0–12 岁）：海绵与雕刻家</h2>
<p><strong>大脑特征：神经元突触的“大爆炸”与“修剪”</strong></p>
<p>在这个阶段，大脑的神经可塑性处于人生的绝对巅峰。儿童的大脑就像一块超级海绵，神经元之间的连接（突触）以惊人的速度疯狂生长，甚至远远超出了实际需要。随后，大脑会根据环境的刺激进行<strong>“修剪（Synaptic Pruning）”</strong>——常用的神经通路被加固，不常用的被淘汰。</p>
<ul>
  <li><strong>重在“输入”而非“输出”：</strong>这个阶段的学习本质是“感知世界”。语言、运动、基本的情感交互，都是在构建大脑的底层操作系统。</li>
  <li><strong>游戏即学习：</strong>没必要在这个阶段强迫孩子进行过度抽象的逻辑推演。去触摸泥土、去听音乐、去奔跑、去自由游戏，就是最好的神经元激活方式。</li>
  <li><strong>选择的重点：</strong>提供丰富、多元、安全的环境刺激。这个时候建立的底层安全感和好奇心，是未来一生学习的燃料。</li>
</ul>

<h2>二、少年与青春期（13–19 岁）：重组的引擎与未成熟的刹车</h2>
<p><strong>大脑特征：边缘系统的活跃与前额叶的“施工中”</strong></p>
<p>青春期的大脑经历着第二次大规模的重组。此时，负责情绪、奖赏和冲动的“边缘系统”已经高度发达；但是，负责理性决策、风险评估和冲动控制的<strong>“前额叶皮层”（大脑的 CEO）</strong>却要到 25 岁左右才完全成熟。同时，神经纤维的<strong>髓鞘化（Myelination）</strong>加速，大脑的信息传递速度大幅提升。</p>
<ul>
  <li><strong>探索自我与社交：</strong>此时的学习已经不再局限于书本，最重要的是“社会化学习”。青少年极其关注同伴评价，这是在学习如何在群体中定位自我。</li>
  <li><strong>抽象思维的觉醒：</strong>运算速度极快，开始能够理解复杂的数学模型、哲学概念和宏大的价值观。</li>
  <li><strong>选择的重点：</strong>寻找并确立“身份认同”。这个阶段适合进行高强度的硬知识积累（如应对高考），同时必须允许他们试错、叛逆和探索边界，因为这是前额叶成熟的必经之路。</li>
</ul>

<h2>三、青年期（20–35 岁）：流体智力的巅峰与专才的崛起</h2>
<p><strong>大脑特征：前额叶发育完全，流体智力登顶</strong></p>
<p>25 岁左右，大脑的前额叶终于发育成熟，人具备了真正的长远规划能力。此时，人的<strong>“流体智力（Fluid Intelligence）”</strong>——即在面对新环境、新问题时，快速反应、模式识别、信息加工和逻辑推理的能力——达到人生的最高峰。记忆力、专注力和精力都处于最佳状态。</p>
<ul>
  <li><strong>功利性与专业化：</strong>这是职业生涯的起步期，学习的核心目的是“安身立命”。你需要像一把尖刀一样，在一个细分领域里深深扎进去，成为某个专业的不可替代者。</li>
  <li><strong>在行动中学习：</strong>从学校的“被动吸收”转向职场的“实战演练”。</li>
  <li><strong>选择的重点：</strong>刻意练习。利用巅峰的运算速度和记忆力，考取最难的证书，掌握最复杂的技术，构建自己的核心竞争力壁垒。</li>
</ul>

<h2>四、中年期（35–60 岁）：晶体智力的复兴与战略家的视野</h2>
<p><strong>大脑特征：运算速度下降，晶体智力登顶</strong></p>
<p>到了中年，你不得不承认一个事实：你的记忆力不如 20 岁了，熬夜恢复的速度变慢了，流体智力开始缓慢下降。但是，大自然给予了中年代偿——<strong>“晶体智力（Crystallized Intelligence）”</strong>达到巅峰。晶体智力是指人一生中积累的知识、经验、词汇量以及对复杂社会规则的理解。中年人的大脑，两个半球的协同工作能力更强，更擅长将看似不相关的信息建立连接。</p>
<ul>
  <li><strong>从“点”到“网”：</strong>中年人不应该再和年轻人拼谁学新代码更快、谁背单词更熟。你的优势在于“见识”和“模式识别”。你看过周期，经历过盛衰，你学习的重点是“跨界整合”。</li>
  <li><strong>做减法与找杠杆：</strong>摒弃低效的勤奋，学习如何调动资源、如何识人善任、如何制定战略。</li>
  <li><strong>选择的重点：</strong>哲学、历史、人文学科、管理学。这个阶段的学习，是为了解释自己前半生的经验，形成自己的一套人生哲学和方法论系统（也就是所谓的“智慧”）。</li>
</ul>

<h2>五、老年期（60 岁以上）：智者的传承与纯粹的丰盈</h2>
<p><strong>大脑特征：萎缩与代偿并存，情绪调节能力的巅峰</strong></p>
<p>虽然大脑体积可能开始轻微萎缩，神经传导变慢，但<strong>神经可塑性贯穿人的一生，从未停止</strong>。研究表明，面对同一个任务，年轻人可能只激活单侧大脑区域，而老年人会同时激活双侧大脑区域来代偿（这被称为 <code>HAROLD 模型</code>）。更重要的是，老年人大脑的杏仁核对负面信息的反应减弱，对正面信息的反应保留，情绪调节能力达到人生的顶峰，他们比任何阶段都更容易感到幸福。</p>
<ul>
  <li><strong>无用之用，方为大用：</strong>退出了残酷的社会竞争，学习终于回到了最纯粹的状态。不再为了考试，不再为了升职，仅仅为了热爱。</li>
  <li><strong>输出与传承：</strong>将自己一生的晶体智力凝结起来，讲给后辈听。写作、讲述、指导年轻人，是这个阶段最好的学习。</li>
  <li><strong>选择的重点：</strong>艺术、园艺、一门新语言、或者任何年轻时想做却没时间做的事。保持学习的习惯，是抵抗认知衰退（如阿尔茨海默症）最好的认知储备。</li>
</ul>

<h2>六、全周期成长图谱：五个季节的大脑说明书</h2>
<figure class="ig-fig">
  <div class="fig-wide">
    <svg viewBox="0 0 700 208" role="img" aria-label="人生五阶段大脑说明书卡片">
      <rect x="8" y="14" width="130" height="180" rx="12" fill="#fff7ed" stroke="#fed7aa" stroke-width="1.4"/>
      <text x="73" y="38" text-anchor="middle" font-size="12.5" font-weight="800" fill="#9a3412">0–12 幼年</text>
      <text x="73" y="58" text-anchor="middle" font-size="11" font-weight="700" fill="#c2410c">海绵与雕刻家</text>
      <line x1="18" y1="68" x2="128" y2="68" stroke="#fed7aa"/>
      <text x="18" y="90" font-size="11" fill="#475569">• 突触爆炸与修剪</text>
      <text x="18" y="112" font-size="11" fill="#475569">• 重在感知与输入</text>
      <text x="18" y="134" font-size="11" fill="#475569">• 游戏即最好学习</text>
      <text x="73" y="176" text-anchor="middle" font-size="10.5" font-weight="700" fill="#9a3412">建底层安全感</text>

      <rect x="146" y="14" width="130" height="180" rx="12" fill="#eff6ff" stroke="#93c5fd" stroke-width="1.4"/>
      <text x="211" y="38" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1e3a8a">13–19 青春</text>
      <text x="211" y="58" text-anchor="middle" font-size="11" font-weight="700" fill="#1d4ed8">引擎与刹车施工</text>
      <line x1="156" y1="68" x2="266" y2="68" stroke="#bfdbfe"/>
      <text x="156" y="90" font-size="11" fill="#334155">• 边缘活跃/髓鞘化</text>
      <text x="156" y="112" font-size="11" fill="#334155">• 抽象思维觉醒</text>
      <text x="156" y="134" font-size="11" fill="#334155">• 允许试错建认同</text>
      <text x="211" y="176" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1e3a8a">硬知识黄金积累</text>

      <rect x="284" y="14" width="132" height="180" rx="12" fill="#f0fdf4" stroke="#86efac" stroke-width="1.4"/>
      <text x="350" y="38" text-anchor="middle" font-size="12.5" font-weight="800" fill="#065f46">20–35 青年</text>
      <text x="350" y="58" text-anchor="middle" font-size="11" font-weight="700" fill="#047857">超级计算机</text>
      <line x1="294" y1="68" x2="406" y2="68" stroke="#bbf7d0"/>
      <text x="294" y="90" font-size="11" fill="#334155">• 流体智力登顶</text>
      <text x="294" y="112" font-size="11" fill="#334155">• 前额叶完全成熟</text>
      <text x="294" y="134" font-size="11" fill="#334155">• 刻意练习成专才</text>
      <text x="350" y="176" text-anchor="middle" font-size="10.5" font-weight="700" fill="#065f46">攻城略地建壁垒</text>

      <rect x="424" y="14" width="132" height="180" rx="12" fill="#fffbeb" stroke="#fcd34d" stroke-width="1.4"/>
      <text x="490" y="38" text-anchor="middle" font-size="12.5" font-weight="800" fill="#92400e">35–60 中年</text>
      <text x="490" y="58" text-anchor="middle" font-size="11" font-weight="700" fill="#b45309">战略家与服务器</text>
      <line x1="434" y1="68" x2="546" y2="68" stroke="#fde68a"/>
      <text x="434" y="90" font-size="11" fill="#475569">• 晶体智力复兴</text>
      <text x="434" y="112" font-size="11" fill="#475569">• 从「点」连成「网」</text>
      <text x="434" y="134" font-size="11" fill="#475569">• 跨界整合找杠杆</text>
      <text x="490" y="176" text-anchor="middle" font-size="10.5" font-weight="700" fill="#92400e">哲学历史炼智慧</text>

      <rect x="564" y="14" width="128" height="180" rx="12" fill="#f5f3ff" stroke="#c4b5fd" stroke-width="1.4"/>
      <text x="628" y="38" text-anchor="middle" font-size="12.5" font-weight="800" fill="#4c1d95">60+ 老年</text>
      <text x="628" y="58" text-anchor="middle" font-size="11" font-weight="700" fill="#6d28d9">厚重之书与传承</text>
      <line x1="574" y1="68" x2="682" y2="68" stroke="#ddd6fe"/>
      <text x="574" y="90" font-size="11" fill="#475569">• 双脑协同代偿</text>
      <text x="574" y="112" font-size="11" fill="#475569">• 情绪调节巅峰</text>
      <text x="574" y="134" font-size="11" fill="#475569">• 无用之用为大用</text>
      <text x="628" y="176" text-anchor="middle" font-size="10.5" font-weight="700" fill="#4c1d95">热爱写作传后辈</text>
    </svg>
  </div>
  <div class="fig-narrow">
    <svg viewBox="0 0 340 430" role="img" aria-label="人生五阶段大脑说明书（竖排）">
      <rect x="8" y="8" width="324" height="74" rx="12" fill="#fff7ed" stroke="#fed7aa"/>
      <text x="22" y="32" font-size="13" font-weight="800" fill="#9a3412">0–12 幼年 · 海绵与雕刻家</text>
      <text x="22" y="54" font-size="11.5" fill="#475569">突触爆炸与修剪 · 感知世界 · 游戏即学习</text>

      <rect x="8" y="92" width="324" height="74" rx="12" fill="#eff6ff" stroke="#93c5fd"/>
      <text x="22" y="116" font-size="13" font-weight="800" fill="#1e3a8a">13–19 青春期 · 引擎与施工的刹车</text>
      <text x="22" y="138" font-size="11.5" fill="#334155">抽象思维觉醒 · 高强度硬知识积累 · 允许试错</text>

      <rect x="8" y="176" width="324" height="74" rx="12" fill="#f0fdf4" stroke="#86efac"/>
      <text x="22" y="200" font-size="13" font-weight="800" fill="#065f46">20–35 青年 · 算力惊人的超级计算机</text>
      <text x="22" y="222" font-size="11.5" fill="#334155">流体智力登顶 · 刻意练习 · 在细分领域成专才</text>

      <rect x="8" y="260" width="324" height="74" rx="12" fill="#fffbeb" stroke="#fcd34d"/>
      <text x="22" y="284" font-size="13" font-weight="800" fill="#92400e">35–60 中年 · 装满经验的服务器</text>
      <text x="22" y="306" font-size="11.5" fill="#475569">晶体智力登顶 · 跨界整合连点成网 · 输出战略</text>

      <rect x="8" y="344" width="324" height="78" rx="12" fill="#f5f3ff" stroke="#c4b5fd"/>
      <text x="22" y="368" font-size="13" font-weight="800" fill="#4c1d95">60+ 老年 · 沉淀岁月的厚重大书</text>
      <text x="22" y="390" font-size="11.5" fill="#475569">情绪调节巅峰 · 纯粹为热爱而学 · 指导与传承</text>
    </svg>
  </div>
  <div class="ig-cap">图 2：人生五个季节的大脑说明书——在每个季节播种最合适的那颗种子</div>
</figure>

<section class="ig-appendix">
  <h2>结语：在不同季节开不同的花</h2>
  <p>如果在一生中，你始终用高中的标准（拼记忆力和刷题）来衡量自己，你的人生注定是一场充满挫败感的下坡路。</p>
  <p>但如果你读懂了大脑的说明书，你会发现生命的每一个阶段都大有可为：</p>
  <ul>
    <li><strong>20 岁时</strong>，你是一台算力惊人的超级计算机，你的任务是飞速运转，攻城略地；</li>
    <li><strong>40 岁时</strong>，你是一台装满了海量数据和成熟算法的服务器，你的任务是连接万物，输出战略；</li>
    <li><strong>60 岁时</strong>，你是一本沉淀了岁月精华的厚重大书，你的任务是感受从容，传递智慧。</li>
  </ul>
  <p style="margin-bottom:0"><strong>“做时间的朋友”，绝不是对青春的执拗挽留，而是在人生的不同季节，从容地播种不同的种子，开出不同颜色的花。顺应你的大脑，在不同阶段发掘最适合自己的学习之道，这才是终身学习的真正奥义。</strong></p>
</section>
`;

export async function renderFriendOfTimeArticle(view) {
  return renderEssayArticle(view, {
    slug: 'friend-of-time',
    shortTitle: '做时间的朋友',
    orderNo: 4,
    html: ARTICLE_HTML,
    ctaLabel: '📖 回到专栏首页',
    ctaRoute: '#/essays',
  });
}
