# 错题快录 · 微信小程序端

学习网站（learning_highschool）的微信小程序客户端：**拍照/选图 → 写提示词 → 秒级提交 → 服务器后台 AI 识图审核 → 自动/人工复核入库 → 错题本查看**。

## 目录结构

```
miniprogram/
  project.config.json  # touristappid 测试号，导入开发者工具后可直接运行
  config.js            # 后端地址 BASE_URL（换域名/端口改这里）
  app.js / app.json / app.wxss
  utils/api.js         # 请求封装：Bearer token、401 自动跳登录、base64 读文件、压缩
  pages/login/         # 网站账号密码登录（POST /session/login，token 存 7 天）
  pages/capture/       # 拍照录入：学科/章节、提示词(note)、压缩到 6MB 内秒传
                         #   底部「🌐 打开网站做题」入口：复制网址并弹窗指引到浏览器打开
                         #   （个人主体小程序不支持 web-view，且 sslip.io 无法备案，故不能内嵌网页）
  pages/jobs/          # 审核任务列表：6 秒轮询 processing 任务，终态提醒
  pages/result/        # 识别结果：原图预览；manual_review 可编辑题干/选项/答案后入库
  pages/list/          # 错题本：分组概览 + 待复核题目列表，下拉刷新
```

## 开发调试（5 分钟上手）

1. PC 安装[微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)（稳定版），手机微信扫码登录
2. **注册正式 AppID（要用真机就必须）**：[mp.weixin.qq.com](https://mp.weixin.qq.com) 注册小程序（个人主体免费，不需发布不需备案）→「开发管理-开发设置」拿 AppID → 填入 `project.config.json` 的 `appid`。
   注意：测试号 touristappid 只支持 PC 模拟器，**不支持真机调试/预览**；只跑 PC 可以先用测试号
3. 开发者工具 → 导入项目 → 目录选 `miniprogram/`
4. 详情 → 本地设置 → 勾选 **「不校验合法域名、web-view、TLS 版本以及 HTTPS 证书」**
5. 编译即可跑通全部流程。后端默认连线上 `https://123-56-217-104.sslip.io:8090`（见 `config.js`），也可改成本地局域网 IP 供真机直连
6. 手机端：工具点「真机调试」扫码，或点「预览」后手机右上角「···」→「开发调试」开启（两种方式都会跳过域名校验）。**多台手机各自扫码连接，任务按登录账号隔离**

对应后端接口链（均已上线）：

| 步骤 | 接口 |
|---|---|
| 提交识图 | `POST /api/v1/wrongbook/photo/recognize`（`async_mode:true`，秒回 job_id） |
| 轮询状态 | `GET /api/v1/wrongbook/photo/job/{job_id}` |
| 人工复核入库 | `POST /api/v1/wrongbook/photo/save-batch` |
| 错题本 | `GET /api/v1/wrongbook` |
| 学科章节 | `GET /api/v1/wrongbook/taxonomy` |

## 两阶段设计说明

微信 `wx.request` 超时上限 60 秒，而 AI 识图+GPT 确认通常 1~2 分钟，所以：

1. 前台只做「压缩 → base64 → 提交」，服务器收到后建 `photo_jobs` 任务并立即返回
2. 服务器后台线程执行 GLM 识图 → GPT 对照原图确认 → 一致则自动入库（`state=saved`）
3. 有修订时任务停在 `manual_review`，小程序 result 页人工编辑后 `save-batch` 入库
4. 任务幂等：同账号同图片重复提交返回缓存结果；失败任务可通过网站端或本地工具重试

配额：识图 10 次/天（`ai_config` 可调），capture 页与 list 页显示当日用量。

## 正式上线清单（当前用测试号 + 免费域名，发布前必须完成）

1. **注册小程序**：mp.weixin.qq.com，个人主体免费（拍照+网络请求权限个人主体都可用）
2. **域名硬性要求**：request 合法域名必须是 **已备案 + HTTPS + 443 标准端口（不带端口号）**
   - 当前 `123-56-217-104.sslip.io:8090` 是 sslip.io 通配域名，无法备案，正式版用不了
   - 方案：买域名（~几十元/年）→ 阿里云 ICP 备案 → Caddy 站点块加入该域名（`deploy/configure_caddy.py --domains 你的域名`，会同时服务 443）→ 微信公众平台「开发管理-服务器域名」添加 `https://你的域名`
3. `config.js` 的 `BASE_URL` 改成 `https://你的域名`（不带端口）
4. `project.config.json` 的 `appid` 换成正式 AppID
5. 上传代码 → 提交审核（个人主体展示类工具通常顺利）→ 发布

## 注意事项

- `tools/wrongbook_tool`（本地录入工具）与网页端 `web/demo/photo.html` 走的是同步接口，本次未改动，互不影响
- 经拍照链自动入库的记录 `review_status=needs_review`，需在网站端或本地工具完成 GPT 强审核后才进入正式练习（与网页端行为一致）
