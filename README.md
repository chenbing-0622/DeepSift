# DeepSift

DeepSift 是一个能自主规划问题、检索网页、阅读来源并生成带引用报告的深度研究 Agent。

- 前端：Next.js、React、TypeScript、Tailwind CSS
- 后端：Python、FastAPI、LangChain
- LLM：DeepSeek（通过 OpenAI 兼容接口连接）
- 检索：DuckDuckGo 搜索 + 网页正文抽取

## 项目结构

```text
deepsift/
├─ backend/       FastAPI 与研究 Agent
├─ frontend/      Next.js 研究工作台
└─ docker-compose.yml
```

## 本地启动

### 1. 后端

进入 `backend`，将 `.env` 中的 `DEEPSEEK_API_KEY` 改为真实 Key：

```bash
cd backend
uv sync
```

启动后端：

```powershell
uv run uvicorn app.main:app --reload --port 8000
```

API 文档：http://localhost:8000/docs

在 PyCharm 中打开 `backend` 目录，选择 uv 作为包管理器。执行一次
`uv sync` 后，将项目解释器设置为：

```text
backend\.venv\Scripts\python.exe
```

可以直接在 PyCharm Terminal 中执行
`uv run uvicorn app.main:app --reload --port 8000`。

### 2. 前端

```bash
cd frontend
npm install
npm run dev
```

访问：http://localhost:3000

在 WebStorm 中打开 `frontend` 目录。Node.js 解释器选择本机的 Node.js LTS，
包管理器选择 npm，然后直接运行 `package.json` 中的 `dev` 脚本。

## Docker Compose

修改 `backend/.env` 后，在项目根目录运行：

```bash
docker compose up --build
```

## 说明

当前版本使用内存保存研究任务，重启后任务会清空。正式部署时可以把 `ResearchStore` 替换为 Redis/PostgreSQL，并将后台任务迁移到 Celery、RQ 或独立 Worker。

