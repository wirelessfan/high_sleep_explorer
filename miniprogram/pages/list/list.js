const { request } = require('../../utils/api');

const REVIEW_VIEW = {
  needs_review: { label: '待复核', badge: 'badge-review' },
  needs_transcription: { label: '待转录', badge: 'badge-review' },
  ready: { label: '已就绪', badge: 'badge-ready' },
};

const SUBJECT_LABELS = {
  math: '数学', physics: '物理', chemistry: '化学', biology: '生物', geography: '地理', cross: '综合',
};

function toView(it) {
  const rv = REVIEW_VIEW[it.review_status] || { label: it.review_status || '—', badge: 'badge-grey' };
  const isDuplicate = it.is_duplicate === true;
  return {
    id: it.id,
    stem: it.stem || '（题干待转录，可在网站端转录）',
    topicTitle: it.topic_title || '',
    subject: SUBJECT_LABELS[it.subject] || '',
    skill: it.skill === '拍照录入' ? '' : (it.skill || ''),
    wrongCount: it.wrong_count || 0,
    reviewLabel: isDuplicate ? '重复题目' : rv.label,
    reviewBadge: isDuplicate ? 'badge-grey' : rv.badge,
    isDuplicate,
    duplicateOfTitle: it.duplicate_of_title || '',
    duplicateCount: it.duplicate_count || 0,
  };
}

Page({
  data: {
    nickname: '',
    topics: [],
    items: [],
    duplicateTotal: 0,
    usedToday: null,
    loading: false,
  },

  onShow() {
    this.setData({ nickname: wx.getStorageSync('learn.nickname') || '同学' });
    this.refresh();
  },

  onPullDownRefresh() {
    this.refresh().finally(() => wx.stopPullDownRefresh());
  },

  refresh() {
    this.setData({ loading: true });
    return request('/wrongbook')
      .then((data) => {
        const mapped = (data.items || []).map(toView);
        // 主记录排在前面，重复题目折叠排在后面
        mapped.sort((a, b) => Number(a.isDuplicate) - Number(b.isDuplicate));
        this.setData({
          topics: (data.summary && data.summary.topics) || [],
          items: mapped,
          duplicateTotal: data.duplicate_count || mapped.filter((x) => x.isDuplicate).length,
          usedToday: data.ai ? data.ai.used_today : null,
        });
      })
      .catch((err) => wx.showToast({ title: err.message, icon: 'none' }))
      .finally(() => this.setData({ loading: false }));
  },

  logout() {
    wx.showModal({
      title: '切换账号',
      content: '确定退出当前登录并切换到其他账号吗？',
      success: (res) => {
        if (!res.confirm) return;
        request('/session/logout', { method: 'POST', skipAuthRedirect: true })
          .catch(() => {})
          .finally(() => {
            wx.removeStorageSync('learn.token');
            wx.removeStorageSync('learn.nickname');
            wx.removeStorageSync('learn.taxonomy');
            wx.reLaunch({ url: '/pages/login/login' });
          });
      },
    });
  },
});
