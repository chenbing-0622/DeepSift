# DeepSift App

基于 Next.js 的完整深度研究 Agent。页面、研究任务 API、网页检索和 DeepSeek 模型调用均位于同一项目。

## 启动

```bash
npm install
npm run dev
```

访问 `http://localhost:3000`。DeepSeek 配置保存在 `.env.local`，参考 `.env.example`。

Docker 部署时通过运行环境注入 `DEEPSEEK_API_KEY` 等变量；镜像构建上下文会排除本地环境文件，避免把 token 写入镜像。

## 主要接口

- `GET /api/health`：服务与模型信息
- `POST /api/research`：创建研究任务
- `GET /api/research`：研究历史
- `GET /api/research/:taskId`：任务进度和报告

研究任务暂存在 Node.js 进程内存中，重启开发服务器后会清空。
