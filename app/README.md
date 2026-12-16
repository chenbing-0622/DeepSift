# DeepSift App

基于 Next.js 的完整深度研究 Agent。页面、研究 API、网页检索和 DeepSeek 模型调用均位于同一项目。

为适配腾讯云 EdgeOne Pages 的 Serverless 运行时，本项目采用**无状态分步执行**架构：

- 服务端不保存任务状态，`POST /api/research` 返回完整任务快照；
- 前端持有任务快照，轮询调用 `POST /api/research/step` 每次推进一个研究阶段（planning → searching → reading → verifying → writing），单请求耗时可控在函数超时之内；
- 研究历史保存在浏览器 localStorage，不再依赖服务端内存。

## 本地启动

```bash
npm install
npm run dev
```

访问 `http://localhost:3000`。DeepSeek 配置保存在 `.env.local`，参考 `.env.example`（演示环境请勿填写真实 Key）。

## 部署到 EdgeOne Pages

1. **配置环境变量**：控制台「项目设置 → 环境变量」中添加 `DEEPSEEK_API_KEY`（必填，留空会导致研究接口报错）、`DEEPSEEK_BASE_URL`、`DEEPSEEK_MODEL`、`SEARCH_MAX_RESULTS`、`MAX_SOURCES` 等。
2. **构建配置**：保持默认（框架自动识别 Next.js，构建命令 `npm run build`）。**不要**启用 standalone 输出——`next.config.mjs` 已改为仅在 `NEXT_OUTPUT=standalone` 时开启，EdgeOne Pages 不需要。
3. **函数超时**：单个研究阶段约为一次 DeepSeek 长调用（代码内上限 90s），若平台允许，请把函数执行超时调整到 ≥ 120 秒。
4. **Git 导入部署**（推荐）：推送到 GitHub/Gitee 后在控制台导入仓库；或 ZIP 上传时**不要**打包 `node_modules`、`.next`、`.env.local`。
5. **CLI 部署**（可选）：`npm i -g edgeone && edgeone login`，然后在项目目录执行 `edgeone pages deploy . -n <项目名>`。CLI 生成的 `.edgeone/` 目录不要提交到 Git。
6. **网络出口**：函数需能访问 `html.duckduckgo.com`、各来源站点与 `api.deepseek.com`；境内节点对 DuckDuckGo 的连通性请先用 `/api/health` 与一次快速研究验证。

## 主要接口

- `GET /api/health`：服务与模型信息
- `POST /api/research`：创建研究任务，返回完整任务快照
- `POST /api/research/step`：请求体 `{ task }`，推进一个研究阶段并返回新快照

## Docker 部署（保留）

```bash
docker build -t deepsift-app .
docker run -e DEEPSEEK_API_KEY=... -p 3000:3000 deepsift-app
```

Dockerfile 内已设置 `NEXT_OUTPUT=standalone`，镜像构建上下文会排除本地环境文件。
