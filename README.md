# KaneBlog

个人博客前端项目（Vue 3 + TypeScript + Vite）。当前为 **Mock 数据驱动** 的完整演示版，可在无后端情况下本地开发、调试全部页面。

---

## 环境要求

| 工具 | 版本建议 |
|------|----------|
| Node.js | **20+**（推荐 LTS；Vite 8 需较新版本） |
| npm | 10+（随 Node 安装即可） |
| Git | 任意近期版本 |

检查版本：

```bash
node -v
npm -v
```

---

## 快速开始（新机器 3 步）

### 1. 克隆仓库

```bash
git clone <你的仓库地址>
cd Blog    # 仓库目录名以实际为准
```

### 2. 安装依赖

前端代码在 `blog-ui/`，**开发主入口在这里**：

```bash
cd blog-ui
npm install
```

> 仓库根目录也有 `package.json`，目前仅少量共享依赖；日常开发只需安装 `blog-ui` 即可。

### 3. 启动开发服务器

```bash
npm run dev
```

终端会输出本地地址，一般为：

```
http://localhost:5173
```

浏览器打开即可。

---

## 常用命令

在 `blog-ui/` 目录下执行：

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器（热更新） |
| `npm run build` | 类型检查 + 生产构建，产物在 `dist/` |
| `npm run preview` | 本地预览构建结果 |

---

## 项目结构

```
Blog/
├── blog-ui/                 # 前端主工程（日常开发在这里）
│   ├── src/
│   │   ├── api/             # API 层：http.ts、index.ts、mock/
│   │   ├── pages/           # 页面（首页、文章、Admin 等）
│   │   ├── components/      # UI 组件
│   │   ├── composables/     # 组合式函数（如 useAuth）
│   │   └── router/          # 路由
│   ├── public/
│   └── package.json
├── docs/                    # 需求与设计文档
├── .gitignore
└── README.md
```

---

## Mock 模式与测试账号

当前 **所有 API 走内存 Mock**，无需启动 Spring Boot。

开关位置：`blog-ui/src/api/mock/index.ts`

```ts
const MOCK_ENABLED = true   // false = 切换为真实后端请求
```

### 演示账号

| 角色 | 账号 | 密码 | 说明 |
|------|------|------|------|
| 博主（Admin） | `kane@example.com` 或 `Kane` | `admin123` | 可进 `/admin` 管理后台 |
| 访客 | `v1@test.com` 或 `visitor1` | `123456` | 普通用户，可评论、收藏 |

Mock 数据在 **刷新页面后会重置**（内存数据库）。

---

## 主要页面路由

| 路径 | 说明 |
|------|------|
| `/` | 首页：文章列表、分类/标签/归档筛选、搜索 |
| `/article/:id` | 文章详情、评论、点赞收藏 |
| `/login` `/register` | 登录注册 |
| `/profile` | 个人中心 |
| `/friends` | 友链 |
| `/about` | 关于页 |
| `/admin/dashboard` | 管理后台仪表盘 |
| `/admin/articles` | 文章管理 |
| `/admin/editor/:id?` | Markdown 编辑器（Vditor） |
| `/admin/friends` | 友链审核 |

---

## 用 Cursor / VS Code 开发

1. 用 IDE 打开 **仓库根目录** `Blog/`（或只打开 `blog-ui/` 也行）
2. 推荐安装扩展：**Vue - Official**（Volar）
3. 终端在 `blog-ui` 下执行 `npm run dev`

---

## 切换真实后端（后续）

后端就绪后：

1. 将 `blog-ui/src/api/mock/index.ts` 中 `MOCK_ENABLED` 改为 `false`
2. 在 `blog-ui/vite.config.ts` 增加 dev 代理（示例）：

```ts
export default defineConfig({
  // ...
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
```

3. 将 `uploadApi`（`src/api/index.ts`）改为真实上传接口

页面业务代码 **无需改动**，统一走 `api/index.ts`。

---

## 常见问题

### `npm install` 很慢或失败

可切换国内镜像后再安装：

```bash
npm config set registry https://registry.npmmirror.com
npm install
```

### 端口 5173 被占用

指定其他端口启动：

```bash
npm run dev -- --port 5174
```

### Windows 下 Git 换行符 warning（LF/CRLF）

属于正常提示，不影响使用。可选：

```bash
git config core.autocrlf true
```

### 构建失败

先确认 Node 版本 ≥ 20，再执行：

```bash
cd blog-ui
rm -rf node_modules
npm install
npm run build
```

---

## 远程协作流程（简）

```bash
git pull                  # 开始开发前
# ... 修改代码 ...
git add .
git commit -m "描述变更"
git push
```

---

## 技术栈

- Vue 3 + TypeScript + Vue Router
- Vite 8 + Tailwind CSS 4
- Vditor（Markdown 编辑器）
- Inspira UI / 自定义组件

---

## License

Private / 个人项目（按你的仓库设置为准）
