// 服务器配置：小程序请求的后端地址。
// 开发阶段用 sslip.io 免费域名 + 8090 端口（开发者工具需勾选「不校验合法域名」）。
// 正式发布前必须换成：已备案域名 + 443 标准端口（见 README.md 上线清单）。
module.exports = {
  BASE_URL: 'https://123-56-217-104.sslip.io:8090',
  API_PREFIX: '/api/v1',
  // 单张图片 base64 上限（服务端 MAX_IMAGE_B64 = 6MB，留 0.8MB 余量）
  MAX_IMAGE_B64: 5.2 * 1024 * 1024,
};
