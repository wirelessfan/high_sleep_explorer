/* 全学科「例题精讲」栏目索引与元数据配置
 *
 * 后续新增例题时：
 *   1. 在 EXAMPLES_BY_SUBJECT[subject] 中追加元数据对象
 *   2. 在 views/examples.js 的 renderExampleDetail 中注册对应详情模块
 */

export const EXAMPLE_SUBJECTS = [
  {
    id: 'math',
    name: '数学',
    icon: '📐',
    tagline: '拆开一道母题的骨架，看透隐藏条件与高频陷阱',
    emptyHint: '数学经典母题精讲持续补充中，欢迎到许愿墙点题。',
  },
  {
    id: 'physics',
    name: '物理',
    icon: '🔭',
    tagline: '从受力、能量到临界条件，把抽象模型画成直觉画面',
    emptyHint: '物理「例题精讲」栏目已开通，正在收录力学与电磁学经典母题。',
  },
  {
    id: 'chemistry',
    name: '化学',
    icon: '⚗️',
    tagline: '抓牢守恒主线与微观粒子迁移，一套流程拆穿综合大题',
    emptyHint: '化学「例题精讲」栏目已开通，正在收录电化学与平衡计算经典母题。',
  },
];

export const EXAMPLES_BY_SUBJECT = {
  math: [
    {
      id: 'math-ab-company',
      subject: 'math',
      route: '#/examples/math/math-ab-company',
      title: '甲、乙两公司盈利差最大：离散数列求最值',
      subtitle: '等差 vs 等比 · 作差法找峰值 + 对数估算避坑',
      grade: '高一 / 高二 · 数列与对数',
      difficulty: '中档易错',
      date: '2026-12-02',
      tags: ['离散数列最值', '作差法', '等差与等比', '对数估算'],
      sourceImage: '/assets/examples/math-ab-company.jpg',
      summary: '甲每月多赚 200 万，乙每月递增 10%，为什么算到 n < 7.27 答案却选 8？用动态曲线 + 五步作差法一次看透。',
    },
  ],
  physics: [],
  chemistry: [],
};

export function examplesOf(subject) {
  return EXAMPLES_BY_SUBJECT[subject] || [];
}

export function exampleById(subject, id) {
  return examplesOf(subject).find((item) => item.id === id) || null;
}

export function exampleNeighbors(subject, id) {
  const list = examplesOf(subject);
  const idx = list.findIndex((item) => item.id === id);
  if (idx < 0) return { prev: null, next: null };
  return {
    prev: list[idx - 1] || null,
    next: list[idx + 1] || null,
  };
}
