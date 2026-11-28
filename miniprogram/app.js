const { request } = require('./utils/api');

App({
  onLaunch() {
    // 未登录时强制进入登录页（tabBar 三个页面的兜底守卫）
    if (!wx.getStorageSync('learn.token')) {
      wx.reLaunch({ url: '/pages/login/login' });
    }
  },
  // 各页面共用：拉取 taxonomy 缓存；失败时把错误抛给页面展示（不再静默吞掉）
  loadTaxonomy() {
    const cached = wx.getStorageSync('learn.taxonomy');
    if (cached && cached.subjects && cached.subjects.length) {
      return Promise.resolve(cached);
    }
    return request('/wrongbook/taxonomy')
      .then((data) => {
        wx.setStorageSync('learn.taxonomy', data);
        return data;
      });
  },
});
