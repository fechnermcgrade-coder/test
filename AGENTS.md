# 项目说明

## 项目概览

这是一个基于 Next.js App Router + TypeScript 的“暖心留言板”项目，不再是纯静态 HTML/CSS/JS 站点。

前端负责展示留言板首页和发布表单；后端通过 Next.js Route Handler 使用 `pg` 连接 Supabase Postgres。留言读取和写入都经过服务端接口完成，浏览器端不要直接连接数据库。

当前站点包含：

- `/`：留言板首页，展示品牌导航、首屏介绍、主视觉图片和异步加载的最新留言。
- `/publish`：发布留言页面，包含昵称和留言内容表单。
- `/api/messages`：留言接口，支持读取最新留言和发布新留言。

项目保留温暖、柔和、便签式留言板视觉风格。Next 页面实际使用的主视觉图片位于 `public/assets/message-board-hero.png`。仓库根目录下的 `assets/message-board-hero.png` 是旧静态版本遗留文件，当前 Next 页面不引用它。

## 文件结构

```text
.
├── AGENTS.md
├── .env.local.example
├── .gitignore
├── app/
│   ├── api/messages/route.ts
│   ├── publish/
│   │   ├── page.tsx
│   │   └── publish-form.tsx
│   ├── globals.css
│   ├── layout.tsx
│   ├── message-board.tsx
│   └── page.tsx
├── lib/
│   ├── db.ts
│   └── messages.ts
├── public/
│   └── assets/message-board-hero.png
├── supabase/
│   └── migrations/
│       └── 202605060001_create_messages_board.sql
├── eslint.config.mjs
├── next.config.mjs
├── package.json
├── package-lock.json
└── tsconfig.json
```

## 关键文件职责

### `app/page.tsx`

- 首页入口。
- 渲染导航、首屏文案和主视觉图片。
- 不在服务端阻塞读取数据库，避免从发布页返回首页时被 Supabase 连接延迟拖慢。
- 留言列表由 `app/message-board.tsx` 在客户端异步加载。

### `app/message-board.tsx`

- 客户端留言列表组件。
- 页面先渲染，再请求 `GET /api/messages`。
- 请求失败时显示友好提示；接口自身也会尽量返回示例留言兜底。

### `app/publish/page.tsx`

- 发布留言页面入口。
- 负责页面框架、导航、说明文案和右上角插图。
- 表单交互由 `app/publish/publish-form.tsx` 处理。

### `app/publish/publish-form.tsx`

- 客户端发布表单。
- 校验规则：
  - 昵称不能为空，最多 16 个字。
  - 留言内容不能为空，最多 160 个字。
- 提交到 `POST /api/messages`。
- 发布成功后自动跳回首页并刷新数据。

### `app/api/messages/route.ts`

- 后端留言接口，固定运行在 Node.js runtime。
- `GET /api/messages`：读取最新留言；数据库读取失败时返回示例数据兜底。
- `POST /api/messages`：校验请求体，并通过服务端 PostgreSQL 连接写入 Supabase。
- 前端不要直接连接 Supabase，也不要把数据库连接串暴露给浏览器。

### `lib/db.ts`

- 封装 `pg.Pool`。
- 从 `DATABASE_URL` 读取 PostgreSQL 连接串。
- 对非本地数据库启用 SSL。
- 包含 keepAlive、连接超时配置、连接池重置和瞬时连接错误重试。

### `lib/messages.ts`

- 留言业务逻辑。
- 负责输入校验、读取留言、写入留言、示例数据兜底和数据库行格式转换。
- 写入使用参数化 SQL，避免拼接用户输入。

### `app/globals.css`

- 全站样式文件。
- 使用 CSS 自定义属性维护主题色，例如 `--bg`、`--primary`、`--accent`、`--mint`、`--lilac` 等。
- 保持 8px 圆角、浅色背景、轻阴影、便签式留言卡片。
- 已包含响应式布局规则：
  - `max-width: 900px` 时首页首屏和留言列表改为单列，发布页插图转为文档流布局。
  - `max-width: 720px` 时导航、区块标题和表单按钮改为纵向排列，按钮撑满宽度。
  - `max-width: 420px` 时收紧页面内边距、限制首页首屏图片高度，并减少发布页表单垂直空隙。
- 发布页表单在桌面端应尽量使用面板可用宽度，避免右侧出现大面积无意义留白。

### `supabase/migrations/202605060001_create_messages_board.sql`

- 创建 `public.messages` 表。
- 字段：
  - `id uuid primary key default gen_random_uuid()`
  - `nickname varchar(16) not null`
  - `content varchar(160) not null`
  - `created_at timestamptz not null default now()`
- 包含昵称和内容去空白后的长度约束。
- 启用 RLS。
- 创建 `created_at desc` 索引。
- 插入 3 条初始示例留言。

## 环境变量

本地真实配置写在 `.env.local`，不要提交。

示例文件是 `.env.local.example`：

```env
DATABASE_URL="postgres://postgres.PROJECT_REF:YOUR_PASSWORD@aws-0-REGION.pooler.supabase.com:5432/postgres"
```

推荐生产或长期运行时使用 Supabase Session pooler 连接串。当前如果使用 direct connection，网络抖动时可能出现连接较慢或瞬时断开；代码已经做了重试和读取兜底，但 pooler 连接通常更稳定。

## 运行方式

首次安装依赖：

```powershell
npm.cmd install
```

启动开发服务器：

```powershell
npm.cmd run dev -- --hostname 127.0.0.1 --port 3000
```

访问：

- `http://127.0.0.1:3000/`
- `http://127.0.0.1:3000/publish`

在当前 Windows/PowerShell 环境中优先使用 `npm.cmd`，避免 `npm.ps1` 被执行策略拦截。

如果遇到 `Cannot find module './xxx.js'` 这类 `.next` chunk 错误，通常是 dev server 和 `next build` 同时写 `.next` 造成缓存损坏。处理方式：

1. 停掉当前 Next.js dev server。
2. 删除生成目录 `.next/`。
3. 重新启动 `npm.cmd run dev -- --hostname 127.0.0.1 --port 3000`。

避免在 dev server 正在运行时同时执行 `npm.cmd run build`。

## 当前行为和限制

- 留言会真实写入 Supabase Postgres。
- 发布后立即公开，不做登录、审核、验证码或后台管理。
- 首页首屏不等待数据库，留言列表异步加载。
- `GET /api/messages` 数据库读取失败时会返回示例留言兜底，避免首页崩溃。
- `POST /api/messages` 写入失败时会返回错误提示，不会在客户端泄露数据库密码。
- PowerShell 旧编码环境可能会把中文输出显示成乱码，但源文件应保持 UTF-8。

## 开发约定

- 保持项目轻量，不引入不必要的 UI 框架、ORM 或状态管理库。
- 数据库写入必须在服务端完成，优先通过 `lib/messages.ts` 暴露业务函数。
- SQL 使用参数化查询，不要拼接用户输入。
- 修改留言表结构时同步更新：
  - Supabase migration SQL
  - `lib/messages.ts` 类型和校验
  - 前端表单字段和错误提示
- 新增页面时复用现有导航、`.page` 容器、按钮、表单和卡片样式。
- 修改视觉样式时优先调整 `:root` 中的主题变量，再处理局部样式。
- 保持主要 UI 元素 8px 圆角风格一致。
- 桌面端发布页应让表单控件充分利用白色面板宽度；移动端应避免首屏图片过高、表单空隙过大或按钮与文本框距离失衡。
- 不要提交 `.env.local`、真实数据库连接串、密码或 Supabase 密钥。

## 验证建议

修改后建议至少执行：

```powershell
npm.cmd run lint
npm.cmd run build
```

功能检查：

- 首页能正常打开，主视觉图片显示正常。
- 首页能异步显示留言列表。
- 发布页空提交时显示昵称和留言内容错误。
- 发布页填写合法内容后，`POST /api/messages` 返回 `201`。
- 发布成功后能自动回到首页。
- Supabase `public.messages` 表中新增对应记录。
- 窄屏宽度下导航、首屏、留言卡片和表单按钮保持可读且不重叠。
- 约 356px 宽度下首页首屏图片高度不过高，发布页留言文本框与按钮之间没有明显过大的空隙。
