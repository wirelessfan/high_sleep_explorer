const { request } = require('../../utils/api');

const QTYPE_LABELS = [
  { id: 'choice', label: '选择题' },
  { id: 'fill', label: '填空题' },
  { id: 'solution', label: '解答题' },
];

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

Page({
  data: {
    jobId: '',
    state: '',
    saveMode: '',
    imageSrc: '',
    subjects: [],
    qtypeLabels: QTYPE_LABELS,
    letters: LETTERS,
    questions: [],      // 可编辑视图
    saveResults: null,  // 自动/人工入库结果
    submitting: false,
    submitSummary: '',
  },

  onLoad(query) {
    const jobId = query.job_id || '';
    this.setData({ jobId });
    // taxonomy 失败也不阻断结果加载，兜底返回空数组
    getApp().loadTaxonomy()
      .catch(() => ({ subjects: [] }))
      .then((tax) => this.setData({ subjects: tax.subjects || [] }))
      .then(() => this.loadJob(jobId));
  },

  onUnload() {
    if (this._tempImagePath) {
      wx.getFileSystemManager().unlink({ filePath: this._tempImagePath, fail: () => {} });
      this._tempImagePath = '';
    }
  },

  loadJob(jobId) {
    request(`/wrongbook/photo/job/${jobId}`)
      .then((data) => {
        const result = data.result || {};
        const state = data.state;
        const questions = (result.questions || []).map((q, i) => this.toEditable(q, i));
        this.setData({
          state,
          saveMode: result.save_mode || '',
          questions,
          saveResults: result.save_results || null,
        });
        if (state === 'manual_review' || state === 'saved' || state === 'verified') {
          this.loadImage(jobId);
        }
      })
      .catch((err) => wx.showToast({ title: err.message, icon: 'none' }));
  },

  // 原图接口需要 Authorization，手动拉取二进制写入单张覆盖预览文件（避免堆积占满存储）
  loadImage(jobId) {
    request(`/wrongbook/photo/image/${jobId}`, { responseType: 'arraybuffer' })
      .then((buf) => {
        const fsm = wx.getFileSystemManager();
        const path = `${wx.env.USER_DATA_PATH}/photo_preview.jpg`;
        fsm.writeFile({
          filePath: path,
          data: buf,
          success: () => {
            this._tempImagePath = path;
            this.setData({ imageSrc: path });
          },
        });
      })
      .catch(() => {}); // 预览失败不影响复核
  },

  toEditable(q, index) {
    const subjects = this.data.subjects;
    let subjectIndex = -1;
    if (q.subject) {
      subjectIndex = subjects.findIndex((s) => s.id === q.subject);
    }
    const qtype = q.qtype || 'fill';
    const rawOptions = Array.isArray(q.options) ? q.options.slice() : [];
    const options = rawOptions.length ? rawOptions : (qtype === 'choice' ? ['', '', '', ''] : ['']);
    return {
      itemIndex: index,
      questionNo: q.question_no || String(index + 1),
      qtype,
      qtypeIndex: Math.max(0, QTYPE_LABELS.findIndex((t) => t.id === qtype)),
      subjectIndex,
      stem: q.stem || '',
      options,
      answerText: q.answer_text || '',
      answerIndex: -1,
      include: true,
      uncertain: q.uncertain || [],
      needsImage: q.needs_image === true,
    };
  },

  onToggleInclude(e) {
    const i = e.currentTarget.dataset.index;
    this.setData({ [`questions[${i}].include`]: e.detail.value.length > 0 });
  },

  onStemInput(e) {
    this.setData({ [`questions[${e.currentTarget.dataset.index}].stem`]: e.detail.value });
  },

  onAnswerTextInput(e) {
    this.setData({ [`questions[${e.currentTarget.dataset.index}].answerText`]: e.detail.value });
  },

  onOptionInput(e) {
    const { index, opt } = e.currentTarget.dataset;
    this.setData({ [`questions[${index}].options[${opt}]`]: e.detail.value });
  },

  addOption(e) {
    const i = e.currentTarget.dataset.index;
    const options = this.data.questions[i].options;
    if (options.length >= LETTERS.length) {
      wx.showToast({ title: `最多 ${LETTERS.length} 个选项`, icon: 'none' });
      return;
    }
    this.setData({ [`questions[${i}].options`]: [...options, ''] });
  },

  removeOption(e) {
    const i = e.currentTarget.dataset.index;
    const q = this.data.questions[i];
    if (q.options.length <= 2) {
      wx.showToast({ title: '至少保留两个选项', icon: 'none' });
      return;
    }
    const nextOptions = q.options.slice(0, -1);
    const patch = { [`questions[${i}].options`]: nextOptions };
    if (q.answerIndex >= nextOptions.length) {
      patch[`questions[${i}].answerIndex`] = -1;
    }
    this.setData(patch);
  },

  onPickQtype(e) {
    const i = e.currentTarget.dataset.index;
    const qtypeIndex = Number(e.detail.value);
    const nextType = QTYPE_LABELS[qtypeIndex].id;
    const patch = {
      [`questions[${i}].qtypeIndex`]: qtypeIndex,
      [`questions[${i}].qtype`]: nextType,
    };
    if (nextType === 'choice' && this.data.questions[i].options.length < 2) {
      patch[`questions[${i}].options`] = ['', '', '', ''];
      patch[`questions[${i}].answerIndex`] = -1;
    }
    this.setData(patch);
  },

  onPickSubject(e) {
    const i = e.currentTarget.dataset.index;
    this.setData({ [`questions[${i}].subjectIndex`]: Number(e.detail.value) });
  },

  onPickAnswer(e) {
    const i = e.currentTarget.dataset.index;
    this.setData({ [`questions[${i}].answerIndex`]: Number(e.detail.value) });
  },

  submit() {
    if (this.data.submitting) return;
    const items = [];
    for (const q of this.data.questions) {
      if (!q.include) continue;
      if (!q.stem.trim()) {
        wx.showToast({ title: `第 ${q.questionNo} 题题干为空`, icon: 'none' });
        return;
      }
      const cleanOpts = q.qtype === 'choice' ? q.options.map((o) => o.trim()).filter(Boolean) : [];
      if (q.qtype === 'choice' && cleanOpts.length < 2) {
        wx.showToast({ title: `第 ${q.questionNo} 题至少需要 2 个非空选项`, icon: 'none' });
        return;
      }
      const answer = q.qtype === 'choice' && q.answerIndex >= 0 && q.answerIndex < cleanOpts.length
        ? q.answerIndex : -1;
      const subject = this.data.subjects[q.subjectIndex];
      items.push({
        question_no: q.questionNo,
        stem: q.stem.trim(),
        qtype: q.qtype,
        options: cleanOpts,
        answer,
        answer_text: q.qtype === 'choice' ? '' : q.answerText.trim(),
        picked: -1,
        subject: subject ? subject.id : '',
        skill: '',
        explain: '',
        job_id: this.data.jobId,
        item_index: q.itemIndex,
      });
    }
    if (!items.length) {
      wx.showToast({ title: '请至少勾选一道题', icon: 'none' });
      return;
    }
    this.setData({ submitting: true });
    request('/wrongbook/photo/save-batch', { method: 'POST', data: { items } })
      .then((r) => {
        const results = r.results || [];
        const saved = results.filter((x) => x.status === 'saved').length;
        const dup = results.filter((x) => x.status === 'duplicate').length;
        const failed = results.filter((x) => x.status === 'failed').length;
        this.setData({
          submitSummary: `入库 ${saved} 道，重复跳过 ${dup} 道，失败 ${failed} 道`,
        });
        if (saved) {
          wx.showToast({ title: `已入库 ${saved} 道题`, icon: 'success' });
          setTimeout(() => wx.switchTab({ url: '/pages/list/list' }), 1200);
        } else {
          wx.showToast({ title: failed ? '保存失败，见详情' : '没有新题入库', icon: 'none' });
        }
      })
      .catch((err) => wx.showToast({ title: err.message, icon: 'none' }))
      .finally(() => this.setData({ submitting: false }));
  },
});
