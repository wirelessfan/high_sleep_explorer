const { request } = require('../../utils/api');

const STATE_VIEW = {
  processing: { label: '审核中', badge: 'badge-processing' },
  verified: { label: '已通过', badge: 'badge-saved' },
  saved: { label: '已入库', badge: 'badge-saved' },
  manual_review: { label: '待人工复核', badge: 'badge-review' },
  pending: { label: '未完成', badge: 'badge-pending' },
};

const SUBJECT_LABELS = {
  math: '数学', physics: '物理', chemistry: '化学', biology: '生物', geography: '地理', cross: '综合',
};

const POLL_INTERVAL = 6000;

function toView(job) {
  const view = STATE_VIEW[job.state] || { label: job.state, badge: 'badge-grey' };
  const result = job.result || {};
  const review = result.review || {};
  const rawSubject = (result.metadata && result.metadata.subject) || '';
  return {
    job_id: job.job_id,
    state: job.state,
    label: view.label,
    badge: view.badge,
    questionCount: Array.isArray(result.questions) ? result.questions.length : 0,
    note: (result.metadata && result.metadata.note) || '',
    error: result.error || '',
    reasons: Array.isArray(review.reasons) ? review.reasons.join('；') : '',
    warnings: Array.isArray(result.warnings) ? result.warnings.join('；') : '',
    subject: SUBJECT_LABELS[rawSubject] || rawSubject,
    retrying: false,
  };
}

Page({
  data: {
    jobs: [],
    loading: false,
  },

  onShow() {
    this._active = true;
    this.refresh();
    this.startPolling();
  },

  onHide() {
    this._active = false;
    this.stopPolling();
  },

  onUnload() {
    this._active = false;
    this.stopPolling();
  },

  onPullDownRefresh() {
    this.refresh().finally(() => wx.stopPullDownRefresh());
  },

  startPolling() {
    if (this._timer) return;
    this._timer = setInterval(() => this.pollProcessing(), POLL_INTERVAL);
  },

  stopPolling() {
    if (this._timer) {
      clearInterval(this._timer);
      this._timer = null;
    }
  },

  refresh() {
    this.setData({ loading: true });
    return request('/wrongbook/photo/jobs')
      .then((data) => {
        if (!this._active) return;
        this.setData({ jobs: (data.jobs || []).map(toView) });
      })
      .catch((err) => {
        if (this._active) wx.showToast({ title: err.message, icon: 'none' });
      })
      .finally(() => this.setData({ loading: false }));
  },

  // 只轮询 processing 中的任务，节省请求
  pollProcessing() {
    const processing = this.data.jobs.filter((j) => j.state === 'processing');
    if (!processing.length) return;
    processing.forEach((job) => {
      request(`/wrongbook/photo/job/${job.job_id}`)
        .then((data) => {
          if (!this._active) return;
          const jobs = this.data.jobs.map((j) =>
            j.job_id === data.job_id ? toView(data) : j
          );
          const updated = jobs.find((j) => j.job_id === data.job_id);
          if (updated && job.state === 'processing' && updated.state !== 'processing') {
            const tips = {
              saved: '识图完成，已自动入库 ✅',
              verified: '识图通过 ✅',
              manual_review: '识图完成，需要人工复核 ⚠️',
              pending: '任务未完成：' + (updated.error || '可重试'),
            };
            wx.showToast({ title: tips[updated.state] || updated.label, icon: 'none', duration: 2500 });
          }
          this.setData({ jobs });
        })
        .catch(() => {});
    });
  },

  openJob(e) {
    const job = this.data.jobs.find((j) => j.job_id === e.currentTarget.dataset.id);
    if (!job) return;
    if (job.state === 'processing') {
      wx.showToast({ title: '仍在审核中，请稍候', icon: 'none' });
      return;
    }
    if (job.state === 'pending') {
      // pending 不跳结果页：原因与重试按钮直接在卡片上
      return;
    }
    wx.navigateTo({ url: `/pages/result/result?job_id=${job.job_id}` });
  },

  // pending（GPT 未确认通过）任务重试：异步重新确认，成功后回到 processing 继续轮询
  retryJob(e) {
    const jobId = e.currentTarget.dataset.id;
    const idx = this.data.jobs.findIndex((j) => j.job_id === jobId);
    if (idx < 0 || this.data.jobs[idx].retrying) return;
    this.setData({ [`jobs[${idx}].retrying`]: true });
    request(`/wrongbook/photo/retry/${jobId}`, { method: 'POST', data: { async_mode: true } })
      .then((r) => {
        if (!this._active) return;
        const out = r.result || {};
        if (out.job_id !== jobId) throw new Error('重试返回异常');
        const curIdx = this.data.jobs.findIndex((j) => j.job_id === jobId);
        if (curIdx >= 0) {
          this.setData({ [`jobs[${curIdx}]`]: toView({ job_id: jobId, state: out.state, result: out }) });
        }
        wx.showToast({ title: '已重新提交审核', icon: 'success' });
      })
      .catch((err) => {
        if (!this._active) return;
        wx.showToast({ title: err.message || '重试失败', icon: 'none', duration: 3000 });
        const curIdx = this.data.jobs.findIndex((j) => j.job_id === jobId);
        if (curIdx >= 0) {
          this.setData({ [`jobs[${curIdx}].retrying`]: false });
        }
      });
  },
});
