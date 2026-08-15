# 旅途 AI 旅行规划助手（travel-agent-next）

一个基于 **Next.js + LangGraph** 的 AI 旅行规划助手。它通过状态图驱动的 Agent 自动分析用户意图、调用合适的工具，并以 SSE 流式方式返回结果，帮助用户完成天气查询、景点推荐、行程规划、预算估算等旅行相关任务。

## 功能特性

- 🤖 **LangGraph 智能 Agent**：状态图驱动循环决策（LLM 分析意图 → 自动调用工具 → 汇总结果），复杂问题可自动串联多个工具（如「查景点 → 生成行程 → 估算预算」）。
- 🔧 **8 大专业工具**：天气、景点、行程、预算、签证、货币、打包、翻译，采用「规则 + AI」混合策略。
- 🌊 **SSE 流式输出**：回答内容实时流式返回，工具调用过程（调用中 / 结果卡片）可视化。
- 🔀 **双模型切换**：支持 Ollama 本地模型与 DeepSeek 云端模型，通过环境变量一键切换。
- 🔐 **JWT 认证**：注册 / 登录 / 登出 / 刷新，Access + Refresh 双 Token，bcrypt 密码加密，登录限流与多设备管理。
- 💬 **会话管理**：多会话历史记录，Prisma + PostgreSQL 持久化。
- 🎨 **现代化 UI**：Tailwind CSS 4 + shadcn/ui + framer-motion 动画，Markdown 渲染（含 XSS 过滤）。
- 🐳 **Docker 部署**：一键启动应用 + PostgreSQL 数据库。

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Next.js 16（App Router）+ React 19 + TypeScript 5 |
| AI/Agent | LangChain + LangGraph 1.x |
| 数据库 | PostgreSQL 16 + Prisma 7（`@prisma/adapter-pg`） |
| 状态管理 | Zustand 5 |
| 认证 | jsonwebtoken（JWT）+ bcryptjs |
| 流式输出 | Server-Sent Events（SSE）+ eventsource-parser |
| UI | Tailwind CSS 4、shadcn/ui、framer-motion、lucide-react |
| 内容渲染 | react-markdown + remark-gfm + sanitize-html |
| 校验 | zod |
| 测试 | Vitest 4 |
| 部署 | Docker + docker-compose |

## 架构说明

### Agent 循环

采用 LangGraph `StateGraph`，核心是一个「模型 → 工具 → 模型」的循环：

```
START
  │
  ▼
┌─────────┐   有 tool_calls   ┌─────────┐
│  agent   │ ───────────────▶ │  tools   │
│ (LLM)    │                  │(8 个工具)│
└─────────┘ ◀─────────────── └─────────┘
  │ 无 tool_calls
  ▼
 END（汇总回答）
```

- 系统提示词约束模型**主动**使用工具，而非等待用户指定。
- `shouldContinue` 判断上一条消息是否带 `tool_calls`，决定继续调用工具还是结束。
- `recursionLimit = maxIterations × 2` 控制最大循环次数，防止死循环。

### SSE 流式对话

`POST /api/chat/stream` 返回 `text/event-stream`，事件类型如下：

| 事件 | 说明 |
|------|------|
| `tool_call` | Agent 发起工具调用（含工具名与中文标签） |
| `text` | 模型流式输出的文本片段 |
| `tool_result` | 工具执行完成 |
| `tool_data` | 工具结构化数据（用于前端渲染结果卡片） |
| `done` | 对话结束 |
| `error` | 出错 |

### 鉴权流程

- 密码经 bcrypt 哈希存储；登录成功下发 **Access Token（15 分钟）** + **Refresh Token（7 天）**，均为 httpOnly Cookie。
- Refresh Token 仅存哈希值，支持轮换（每次刷新旧 Token 失效），单用户最多 5 个活跃设备。
- 登录接口按 IP 限流（15 分钟内 5 次）。
- `middleware.ts` 统一拦截：`/api/*` 返回 401，页面重定向到 `/login`；公开路径为 `/api/auth`、`/api/health`、`/login`、`/_next`。

## 目录结构

```
travel-agent-next/
├── app/                          # Next.js App Router
│   ├── api/
│   │   ├── auth/                 # 注册 / 登录 / 登出 / 刷新
│   │   ├── chat/                 # 对话（普通 / 流式 / 历史 / 会话）
│   │   └── health/               # 健康检查
│   ├── history/                  # 历史会话页
│   ├── login/                    # 登录 / 注册页
│   ├── globals.css               # 全局样式
│   ├── layout.tsx                # 根布局
│   └── page.tsx                  # 首页（聊天界面）
├── components/
│   ├── ui/                       # shadcn/ui 基础组件
│   ├── tool-cards/               # 工具结果卡片渲染
│   ├── ChatWindow.tsx            # 聊天窗口
│   ├── MessageBubble.tsx         # 消息气泡
│   ├── QuickActions.tsx          # 快捷操作
│   └── SideBar.tsx               # 侧边栏（会话列表）
├── lib/
│   ├── agent/graph.ts            # LangGraph Agent 定义
│   ├── tools/                    # 8 个旅行工具
│   ├── llm/config.ts             # LLM 配置（Ollama / DeepSeek）
│   ├── auth.ts                   # 认证辅助
│   ├── jwt.ts                    # JWT 签发 / 校验
│   ├── password.ts               # 密码哈希
│   ├── db/                       # Prisma 数据访问层
│   └── stream.ts / api.ts        # 流式 & 前端请求封装
├── prisma/
│   ├── schema.prisma             # 数据模型定义
│   └── generated/                # 生成的 Prisma Client
├── stores/                       # Zustand 全局状态
├── __tests__/                    # Vitest 单元测试
├── middleware.ts                 # 路由鉴权中间件
├── docker-compose.yml
├── Dockerfile
└── ...
```

## 快速开始

### 前置要求

- Node.js 20+
- PostgreSQL 16（本地安装，或用下方 Docker 启动）
- （可选）Ollama，使用本地模型时需要

### 1. 安装依赖

```bash
npm install
```

> `postinstall` 会自动执行 `prisma generate`，生成 Prisma Client。

### 2. 配置环境变量

复制 `.env.local` 并填写配置：

```bash
cp .env.local.example .env.local   # 或手动新建 .env.local
```

`.env.local` 示例：

```env
# 数据库
DATABASE_URL=postgresql://travel:travel123@localhost:5432/travel_agent

# JWT 密钥（生产环境务必替换为随机值）
JWT_ACCESS_SECRET=your-access-secret
JWT_REFRESH_SECRET=your-refresh-secret

# LLM 提供方：ollama 或 deepseek
LLM_PROVIDER=deepseek
DEEPSEEK_API_KEY=sk-xxxxxxxx
DEEPSEEK_MODEL=deepseek-chat

# Ollama（仅当 LLM_PROVIDER=ollama 时生效）
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=qwen3.5:0.8b

# 天气（可选，不填则用内置模拟数据）
WEATHER_API_KEY=

# 其他（可选）
CHAT_TEMPERATURE=0.7
MAX_ITERATIONS=6
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. 启动数据库

方式一：仅用 Docker 启动 PostgreSQL：

```bash
docker compose up -d db
```

方式二：使用本地已安装的 PostgreSQL，确保连接串与 `DATABASE_URL` 一致。

### 4. 初始化数据库

```bash
npm run db:push        # 直接同步 schema 到数据库（无迁移文件）
# 或使用迁移
npm run db:migrate     # 生成并应用迁移
```

### 5. 启动开发服务器

```bash
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)，注册账号后即可开始对话。

## 环境变量

| 变量 | 必填 | 默认值 | 说明 |
|------|:---:|--------|------|
| `DATABASE_URL` | 是 | — | PostgreSQL 连接串 |
| `JWT_ACCESS_SECRET` | 是 | — | Access Token 签名密钥 |
| `JWT_REFRESH_SECRET` | 是 | — | Refresh Token 签名密钥 |
| `LLM_PROVIDER` | 否 | `ollama` | 模型提供方：`ollama` / `deepseek` |
| `DEEPSEEK_API_KEY` | 条件 | — | 使用 DeepSeek 时必填 |
| `DEEPSEEK_MODEL` | 否 | `deepseek-chat` | DeepSeek 模型名 |
| `OLLAMA_BASE_URL` | 否 | `http://localhost:11434` | Ollama 服务地址 |
| `OLLAMA_MODEL` | 否 | `qwen3.5:0.8b` | Ollama 模型名 |
| `WEATHER_API_KEY` | 否 | — | OpenWeatherMap Key，不填则用内置模拟数据 |
| `CHAT_TEMPERATURE` | 否 | `0.7` | 生成温度 |
| `MAX_ITERATIONS` | 否 | `6` | Agent 最大循环次数 |
| `NEXT_PUBLIC_APP_URL` | 否 | `http://localhost:3000` | 前端地址 |
| `COOKIE_SECURE` | 否 | `true` | 登录 Cookie 的 Secure 标志（本地 http 可设 `false`） |

## 工具列表

| 工具名 | 功能 | 数据来源 |
|--------|------|----------|
| `get_weather` | 天气查询 + 穿衣建议 | OpenWeatherMap（或内置模拟数据） |
| `get_attractions` | 景点推荐与目的地信息 | 规则 / AI |
| `generate_itinerary` | 逐日详细行程生成 | AI |
| `calculate_budget` | 旅行总费用估算 | 规则 / AI |
| `check_visa` | 签证要求查询 | 规则 |
| `convert_currency` | 货币换算与消费参考 | 规则 |
| `generate_packing_list` | 打包清单生成 | AI |
| `translate_phrases` | 旅行常用短语翻译 | AI |

## API 接口

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|:---:|
| `POST` | `/api/auth/register` | 注册（密码 ≥8 位，含字母+数字） | 否 |
| `POST` | `/api/auth/login` | 登录（限流 5 次/15 分钟） | 否 |
| `DELETE` | `/api/auth/logout` | 登出 | 是 |
| `POST` | `/api/auth/refresh` | 刷新令牌（Token 轮换） | Refresh |
| `POST` | `/api/chat` | 普通对话，一次性返回 JSON | 是 |
| `POST` | `/api/chat/stream` | SSE 流式对话 | 是 |
| `GET` | `/api/chat/sessions` | 会话列表 | 是 |
| `GET` | `/api/chat/history` | 获取当前会话消息 | 是 |
| `DELETE` | `/api/chat/history` | 清空当前会话消息 | 是 |
| `GET` | `/api/health` | 健康检查 | 否 |

### 对话请求示例

```bash
curl -N http://localhost:3000/api/chat/stream \
  -H "Content-Type: application/json" \
  -H "Cookie: access_token=<你的token>" \
  -d '{"message":"帮我规划一次去东京的三天行程"}'
```

## 数据库模型

| 模型 | 表名 | 说明 |
|------|------|------|
| `User` | `users` | 用户（邮箱唯一） |
| `ChatSession` | `chat_sessions` | 会话（归属用户，级联删除） |
| `Message` | `messages` | 消息（归属会话，级联删除） |
| `RefreshToken` | `refresh_tokens` | 刷新令牌（存哈希，支持撤销） |

## 测试

使用 Vitest 运行单元测试：

```bash
npm test           # 运行一次
npm run test:watch # 监听模式
```

## Docker 部署

一键启动应用 + 数据库：

```bash
docker compose up -d --build
```

- 应用：`http://localhost:3000`
- PostgreSQL：`localhost:5432`（数据持久化在 `pgdata` 卷）
- 如需使用 DeepSeek，在启动前导出 `DEEPSEEK_API_KEY` 环境变量。

## 常用命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 生产构建 |
| `npm run start` | 启动生产服务器 |
| `npm run lint` | ESLint 检查 |
| `npm test` | 运行测试 |
| `npm run db:generate` | 生成 Prisma Client |
| `npm run db:migrate` | 创建并应用迁移 |
| `npm run db:push` | 直接同步 schema（无迁移文件） |
| `npm run db:studio` | 打开 Prisma Studio |

## 注意事项

- `.env` / `.env.local` 已被 `.gitignore` 忽略，请勿将密钥提交到仓库。
- `prisma/generated/` 为 `prisma generate` 的产物，可通过 `npm run db:generate` 重新生成。
- 天气工具在未配置 `WEATHER_API_KEY` 时返回内置模拟数据，仅供演示。
