const config = require('../../config.js');
const { request, readFileBase64, compressImage } = require('../../utils/api');

Page({
  data: {
    subjects: [],       // [{id, label, chapters:[{id,label}]}]
    subjectIndex: -1,
    chapters: [],
    chapterIndex: -1,
    note: '',
    uploading: false,
    statusText: '',
    previewPath: '',
    usedToday: null,
    loadError: '',
    // 网站入口：个人主体小程序不支持 web-view 且域名未备案，只能引导浏览器打开
    siteUrl: config.BASE_URL,
    siteUrlShort: config.BASE_URL.replace(/^https?:\/\//, '').split('/')[0],
  },

  onShow() {
    if (!this.data.subjects.length) {
      this.initTaxonomy();
    }
    this.refreshQuota();
  },

  initTaxonomy() {
    const app = getApp();
    app.loadTaxonomy()
      .then((data) => {
        if (!data.subjects.length) {
          this.setData({ loadError: '服务器返回的学科列表为空' });
          return;
        }
        this.setData({ subjects: data.subjects, loadError: '' });
        const saved = wx.getStorageSync('learn.subjectIndex');
        this.pickSubject(saved >= 0 && saved < data.subjects.length ? saved : 0);
      })
      .catch((err) => {
        console.error('[capture] taxonomy 加载失败:', err);
        this.setData({ loadError: err.message || '学科列表加载失败' });
      });
  },

  retryLoad() {
    this.setData({ loadError: '' });
    this.initTaxonomy();
  },

  refreshQuota() {
    request('/wrongbook')
      .then((data) => {
        const ai = data.ai || {};
        const used = ai.used_by_task ? ai.used_by_task.recognize : null;
        const limit = ai.tasks && ai.tasks.recognize ? ai.tasks.recognize.limit : null;
        this.setData({
          usedToday: used != null && limit != null ? `${used}/${limit}` : null,
        });
      })
      .catch((err) => console.error('[capture] 用量加载失败:', err));
  },

  pickSubject(index) {
    const subject = this.data.subjects[index];
    if (!subject) return;
    this.setData({
      subjectIndex: index,
      chapters: subject.chapters || [],
      chapterIndex: -1,
    });
    wx.setStorageSync('learn.subjectIndex', index);
  },

  onPickSubject(e) {
    this.pickSubject(Number(e.detail.value));
  },

  onPickChapter(e) {
    this.setData({ chapterIndex: Number(e.detail.value) });
  },

  onNoteInput(e) {
    this.setData({ note: e.detail.value });
  },

  chooseAndUpload() {
    if (this.data.uploading) return;
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['compressed'],
      success: (res) => {
        const file = res.tempFiles && res.tempFiles[0];
        if (file && file.tempFilePath) this.uploadPhoto(file.tempFilePath);
      },
      fail: () => {}, // 用户取消，静默
    });
  },

  async uploadPhoto(tempPath) {
    this.setData({ uploading: true, statusText: '准备图片中…', previewPath: tempPath });
    try {
      let src = tempPath;
      try {
        src = await compressImage(src, 60);
      } catch (e) { /* 开发者工具等环境不支持压缩，用原图 */ }

      let b64 = await readFileBase64(src);
      if (b64.length > config.MAX_IMAGE_B64) {
        this.setData({ statusText: '图片偏大，二次压缩中…' });
        try {
          src = await compressImage(src, 40);
          b64 = await readFileBase64(src);
        } catch (e) { /* 保持当前结果 */ }
      }
      if (b64.length > config.MAX_IMAGE_B64) {
        throw new Error('图片超过 6MB 上限，请裁剪后重试或分批拍摄');
      }

      this.setData({ statusText: '上传中…' });
      const subject = this.data.subjects[this.data.subjectIndex] || null;
      const chapter = this.data.chapters[this.data.chapterIndex] || null;
      const r = await request('/wrongbook/photo/recognize', {
        method: 'POST',
        data: {
          image: b64,
          async_mode: true,
          note: this.data.note.trim(),
          subject: subject ? subject.id : '',
          chapter: chapter ? chapter.id : '',
        },
      });
      const out = r.result || {};
      if (out.job_id) {
        const shortId = out.job_id.slice(-6);
        const stateTips = {
          processing: { toast: '已提交，后台审核中', icon: 'success', text: `已提交任务 ${shortId}，后台审核中` },
          saved: { toast: '该图片已录入过', icon: 'none', text: `任务 ${shortId} 已入库，无需重复提交` },
          manual_review: { toast: '该图片待复核，请前往审核任务', icon: 'none', text: `任务 ${shortId} 待人工复核` },
          pending: { toast: '上次未完成，可在审核任务重试', icon: 'none', text: `任务 ${shortId} 未完成，请前往审核任务重试` },
        };
        const tip = stateTips[out.state] || stateTips.processing;
        wx.showToast({ title: tip.toast, icon: tip.icon, duration: 2200 });
        this.setData({ note: '', statusText: tip.text });
        this.refreshQuota();
      } else {
        throw new Error('提交异常，请重试');
      }
    } catch (err) {
      wx.showToast({ title: err.message || '上传失败', icon: 'none', duration: 3000 });
      this.setData({ statusText: '' });
    } finally {
      this.setData({ uploading: false });
    }
  },

  goJobs() {
    wx.switchTab({ url: '/pages/jobs/jobs' });
  },

  goList() {
    wx.switchTab({ url: '/pages/list/list' });
  },

  // 网站做题入口：复制网址并弹窗指引（小程序内无法直接打开外部网页）
  openSite() {
    const url = this.data.siteUrl;
    wx.setClipboardData({
      data: url,
      success: () => {
        wx.showModal({
          title: '网址已复制',
          content: `${url}\n\n打开手机浏览器，粘贴并访问即可进入做题模式；用与小程序相同的账号登录，拍照录的错题两边互通。`,
          confirmText: '知道了',
          showCancel: false,
        });
      },
      fail: () => {
        wx.showModal({
          title: '复制失败',
          content: `请手动记下网址并到浏览器打开：\n${url}`,
          showCancel: false,
        });
      },
    });
  },
});
