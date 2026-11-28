// 统一请求封装：自动携带 Bearer token，401 跳登录（登录接口自身除外），错误统一抛出带 detail 的 Error
const config = require('../config.js');

let relaunching = false;

function token() {
  return wx.getStorageSync('learn.token') || '';
}

function redirectToLogin() {
  if (relaunching) return;
  relaunching = true;
  wx.removeStorageSync('learn.token');
  wx.removeStorageSync('learn.taxonomy');
  wx.reLaunch({ url: '/pages/login/login' });
  setTimeout(() => { relaunching = false; }, 1500);
}

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: config.BASE_URL + config.API_PREFIX + path,
      method: options.method || 'GET',
      data: options.data,
      timeout: options.timeout || 30000,
      responseType: options.responseType || 'text',
      header: Object.assign(
        { 'Content-Type': 'application/json' },
        token() ? { Authorization: 'Bearer ' + token() } : {},
        options.header || {}
      ),
      success(res) {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data);
          return;
        }
        const detail = res.data && res.data.detail;
        if (res.statusCode === 401 && !options.skipAuthRedirect) {
          redirectToLogin();
          reject(new Error(typeof detail === 'string' ? detail : '登录已失效，请重新登录'));
          return;
        }
        const msg = typeof detail === 'string' ? detail : `请求失败（${res.statusCode}）`;
        reject(new Error(msg));
      },
      fail(err) {
        reject(new Error(err.errMsg || '网络请求失败，请检查网络'));
      },
    });
  });
}

// 读文件为 base64（Promise 化），用于拍照上传
function readFileBase64(filePath) {
  return new Promise((resolve, reject) => {
    wx.getFileSystemManager().readFile({
      filePath,
      encoding: 'base64',
      success: (res) => resolve(res.data),
      fail: (err) => reject(new Error(err.errMsg || '读取图片失败')),
    });
  });
}

// 压缩图片（Promise 化）；开发者工具不支持时抛错由调用方回退原图
function compressImage(src, quality) {
  return new Promise((resolve, reject) => {
    wx.compressImage({
      src,
      quality,
      success: (res) => resolve(res.tempFilePath),
      fail: (err) => reject(new Error(err.errMsg || '压缩失败')),
    });
  });
}

module.exports = { request, readFileBase64, compressImage, token };
