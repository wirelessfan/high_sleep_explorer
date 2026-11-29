/* 学习心得体会专栏：文章索引（专栏列表页与文章页共用同一份数据） */

export const COLUMN = {
  route: '#/essays',
  title: '学习心得体会',
  sub: '陪读笔记 · 数理方法论 · 可打印收藏版',
  intro: '这里放的不是教辅，而是「怎么学」的复盘：哪些坑踩过、哪句话点醒了、哪张图画出来题就通了。文章都写给孩子也写给家长，手机上能读，打印成 A4 能贴在书桌前。',
};

export const ESSAYS = [
  {
    slug: 'intuition',
    route: '#/essays/intuition',
    emoji: '📖',
    kicker: '数理思维方法论 · 可打印收藏版',
    title: '看见公式背后的风：数学与物理直觉思维的养成',
    lead: '公式是乐谱，直觉是乐感。背熟乐谱能按部就班弹出音符，但只有长出了乐感，你才能在考场和探索里一眼听出哪里跑了调、哪里藏着捷径。',
    date: '2026-11-22',
    tag: '方法论',
    tags: ['直觉思维', '三角函数', '错题复盘', '亲子共读'],
    sections: ['为什么需要直觉', '大师的直觉时刻', '怎么科学地养成', '今天就能做的四个动作', '给 Sunny 的手账'],
    featured: true,
    ready: true,
  },
  {
    slug: 'phone-harmony',
    route: '#/essays/phone-harmony',
    emoji: '📱',
    kicker: '成长与自律 · 亲子共读 · 可打印收藏版',
    title: '别把手机当敌人，也别让它当老板：高中生与智能手机的和平共处指南',
    lead: '每个时代都有属于自己的诱惑。智能手机不是洪水猛兽，真正决定我们走多远的，是谁握着方向盘：是我们在用手机，还是算法在用我们。',
    date: '2026-11-28',
    tag: '成长自律',
    tags: ['手机自律', '多巴胺管理', '时间掌控', '亲子共读'],
    sections: ['停不下来不是你的错', '算清时间与多巴胺账', '给手机分好三个工位', '五个好玩的控机机关', '投进让你发光的事', '三句和平公约与手账'],
    featured: false,
    isNew: false,
    ready: true,
  },
  {
    slug: 'why-we-learn',
    route: '#/essays/why-we-learn',
    emoji: '🔭',
    kicker: '学习意义与应试破局 · 亲子共读 · 可打印收藏版',
    title: '跨越理想与现实的鸿沟：为谁学习，因何应试？',
    lead: '学习不是为了把已知刷到满级，而是给大脑安装不同的操作系统。认清高考是通往大平台的门票，在规则中优雅跳舞，在内心守护星光。',
    date: '2026-11-28',
    tag: '学习意义',
    tags: ['为谁学习', '思维骨架', '双轨制破局', '亲子共读'],
    sections: ['人为什么要学习', '黄金可塑性窗口', '遗忘后留下了什么', '理想遇上高考指挥棒', '夹缝中守护星光', '结语'],
    featured: false,
    isNew: true,
    ready: true,
  },
  {
    slug: 'friend-of-time',
    route: '#/essays/friend-of-time',
    emoji: '⏳',
    kicker: '脑科学与终身学习 · 亲子共读 · 可打印收藏版',
    title: '做时间的朋友——“活到老，学到老”的重解读',
    lead: '别拿 40 岁的内存去跟 20 岁比算力。读懂大脑五个季节的说明书，青年拼流体智力登顶，中年拼晶体智力整合，每个阶段都大有可为。',
    date: '2026-11-28',
    tag: '脑科学',
    tags: ['终身学习', '脑科学', '流体与晶体智力', '个人成长'],
    sections: ['幼年：海绵与雕刻家', '青春：引擎与刹车', '青年：流体智力登顶', '中年：晶体智力复兴', '老年：传承与丰盈', '全周期成长图谱', '在不同季节开不同的花'],
    featured: false,
    isNew: true,
    ready: true,
  },
  {
    slug: 'chemistry-beauty',
    route: '#/essays/chemistry-beauty',
    emoji: '⚗️',
    kicker: '理科思维与学习密码 · 学科审美 · 可打印收藏版',
    title: '烧杯里的微观宇宙：如何触摸化学之美与破解学习密码',
    lead: '化学不是“理科中的文科”。它是物理法则与生命奇迹之间的桥梁：抓牢结构决定性质、两大反应引擎与三重表征映射，用推导代替死背。',
    date: '2026-11-28',
    tag: '化学思维',
    tags: ['化学之美', '微观涌现', '氧化还原与离子', '三重表征'],
    sections: ['承上启下的桥梁', '周期表与化学键', '高中化学三大思维', '微观造物主'],
    featured: false,
    isNew: true,
    ready: true,
  },
  {
    slug: 'mortals-under-stars',
    route: '#/essays/mortals-under-stars',
    emoji: '🌌',
    kicker: '价值思考与自我定位 · 亲子共读 · 可打印收藏版',
    title: '星空下的凡人：既然注定平凡，为何还要奋斗？',
    lead: '天才决定文明的天花板，凡人托起文明的底盘。奋斗不是为了和天才比肩，而是为了保卫自己的选择权与拒绝权，跳出封闭池塘去大海寻洋流。',
    date: '2026-11-28',
    tag: '成长定位',
    tags: ['拒绝内卷', '奋斗意义', '跨界创新', '自我定位'],
    sections: ['巨轮与微光', '既然平凡为何奋斗', '为什么要学不喜欢的课', '拒绝内卷保持攀登', '送给星空下的你'],
    featured: false,
    isNew: true,
    ready: true,
  },
  {
    slug: 'battery-chemistry',
    route: '#/essays/battery-chemistry',
    emoji: '🔋',
    kicker: '高二选必一 · 电化学硬核专栏 · 手机与新能源车原理',
    title: '从口袋里的手机到飞驰的电动车：一块锂离子电池里的高二电化学',
    lead: '用高二原电池与电解池原理彻底解剖手机和新能源车锂电池：摇椅式嵌锂/脱锂、电极反应式速写、磷酸铁锂 LFP vs 三元锂 NCM、SEI 膜与锂枝晶热失控。',
    date: '2026-11-29',
    tag: '电化学专栏',
    tags: ['锂离子电池', '电动车原理', '高二电化学', '原电池与电解池'],
    sections: ['解剖锂电四大组件', '充放电电极反应式', 'LFP 与三元锂对比', 'SEI 膜与锂枝晶热失控', '电化学大题四步通解'],
    featured: false,
    isNew: true,
    ready: true,
  },
];

export function essayBySlug(slug) {
  return ESSAYS.find((e) => e.slug === slug) || null;
}

/* 上下篇：返回 { prev, next }，没有则为 null */
export function essayNeighbors(slug) {
  const i = ESSAYS.findIndex((e) => e.slug === slug);
  if (i < 0) return { prev: null, next: null };
  return { prev: ESSAYS[i - 1] || null, next: ESSAYS[i + 1] || null };
}

/* 正文字数（去掉插图 SVG、标签与空白），用于自动算阅读时长 */
export function countChars(html) {
  const text = String(html || '')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&[a-z]+;/gi, 'x');
  return text.replace(/\s+/g, '').length;
}
