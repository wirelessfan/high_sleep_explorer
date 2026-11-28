const { request } = require('../../utils/api');

Page({
  data: {
    username: '',
    password: '',
    loading: false,
  },

  onInputUsername(e) {
    this.setData({ username: e.detail.value.trim() });
  },

  onInputPassword(e) {
    this.setData({ password: e.detail.value });
  },

  submit() {
    const { username, password, loading } = this.data;
    if (loading) return;
    if (!username || !password) {
      wx.showToast({ title: '请输入账号和密码', icon: 'none' });
      return;
    }
    this.setData({ loading: true });
    request('/session/login', {
      method: 'POST',
      data: { username, password },
      skipAuthRedirect: true,
    })
      .then((user) => {
        wx.setStorageSync('learn.token', user.token);
        wx.setStorageSync('learn.nickname', user.nickname || user.username || '同学');
        wx.removeStorageSync('learn.taxonomy');
        wx.switchTab({ url: '/pages/capture/capture' });
      })
      .catch((err) => {
        wx.showToast({ title: err.message || '登录失败', icon: 'none' });
      })
      .finally(() => this.setData({ loading: false }));
  },
});
