# 个人博客系统 — 前端实现计划（2026-07-30 同步版）

> 本文档取代 2026-07-27 的初版计划（Nuxt 3 + Naive UI + MSW 方案）。实际开发已改用 Vite 方案并完成前三阶段，此版本与已落地的代码和方案保持一致，作为后续迭代的基准。

**Goal:** 构建一个完整可演示的个人博客前端（红黑主题、强视觉效果），包含首页文章流、文章详情页、Markdown 编辑器、管理后台和互动模块；数据层通过统一 API 封装与后端解耦，后端就绪前用组件内假数据 / mock 支撑演示。

**Architecture:** Vite + Vue 3 单页应用（非 Nuxt，无 SSR）。手写 vue-router 路由表 + 全局守卫；无 Pinia，登录态由 `useAuth` composable + localStorage 管理；HTTP 层为自封装 fetch（`api/http.ts`），所有接口签名集中在 `api/index.ts`。UI 不用现成组件库，采用 Inspira UI 风格的自研红黑主题组件（`components/ui/*`，每组件独立目录 + index.ts 导出）。

**Tech Stack:**

| 领域 | 选型 | 说明 |
|---|---|---|
| 构建 | Vite 8 + vue-tsc | `npm run build` = `vue-tsc -b && vite build`，作为质量门禁 |
| 框架 | Vue 3 组合式 API + TypeScript | **无 auto-import**，所有 Vue API 显式导入 |
| 路由 | vue-router 4 | 手写路由表（非文件路由），`/admin` 前缀统一守卫 |
| 状态 | useAuth composable | localStorage 持久化，无 Pinia |
| HTTP | 自封装 fetch | `api/http.ts` 统一注入 Token、错误归一为 ApiError |
| Markdown 渲染 | marked + highlight.js | 文章页 / 编辑器预览共用管线，红黑 hljs 配色 |
| Markdown 编辑 | Vditor（IR 即时渲染模式） | 类 Typora 体验，深度红黑主题覆盖 |
| UI 组件 | 自研（Inspira UI 风格） | LampEffect、Text3d、GlareCard、FlickeringGrid 等 |

**主题规范:** 黑底（#000 / #0b0b0b / #111 三级）+ 红色主色（rgb(255 60 60)）+ 红粉渐变强调（→ rgb(255 10 84)）。全局唯一样式源在 `style.css`：`.neon-scroll-area` 红黑滚动条、任务列表复选框、`.markdown-body` 基础排版。已知遗留：`#app { text-align: center }`（Vite 模板残留），各页面根元素自行 `text-align: left` 隔断。

---

## File Structure（实际落地）

```
blog-ui/
├── src/
│   ├── api/
│   │   ├── http.ts                # fetch 封装：Token 注入、ApiError 归一
│   │   └── index.ts               # authApi / articleApi / userApi / friendApi / uploadApi / adminApi
│   ├── components/ui/             # 自研组件，每组件独立目录 + index.ts
│   │   ├── avatar/  card-3d/  glare-card/  lamp-effect/  text-3d/
│   │   ├── flickering-grid/  bg-stars/  bg-singularity/  shader-toy/
│   │   ├── rainbow-button/  ripple-button/  interactive-hover-button/
│   │   ├── glow-border/  neon-border/  colourful-text/  blur-reveal/
│   │   ├── toast/                 # 全局轻提示
│   │   └── file-upload/           # 拖拽上传
│   ├── composables/
│   │   └── useAuth.ts             # 登录态：user / isLoggedIn / login / logout
│   ├── pages/
│   │   ├── index.vue              # 首页：LampEffect 主视觉 + 分类筛选 + 文章流
│   │   ├── about.vue  friends.vue # 五区域布局（关于页规范，友链页复用）
│   │   ├── login.vue  register.vue
│   │   ├── article.vue            # 文章详情：五区域 + 目录侧边栏 + 评论/点赞/收藏 UI
│   │   ├── profile.vue            # 个人页：资料 / 收藏 / 回复通知
│   │   ├── not-found.vue          # 404：FlickeringGrid + Text3d
│   │   └── admin/
│   │       ├── AdminLayout.vue    # 左侧菜单 + 右侧内容（朴素红黑，区别于前台）
│   │       ├── articles.vue  categories.vue  tags.vue  users.vue  settings.vue
│   │       └── editor.vue         # 全屏独立页（不嵌 AdminLayout）：Vditor IR + 设置面板
│   ├── router/index.ts            # 路由表 + /admin 守卫 + 404 catch-all
│   └── style.css                  # 全局唯一样式源
└── package.json
```

---

## 阶段进度

### 阶段一：基建 + 核心页面 ✅ 已完成

- [x] Vite + Vue 3 + TS 脚手架，路径别名 `@/`，vue-tsc 严格模式
- [x] 自研 UI 组件体系（Inspira UI 风格移植 + Vite 适配）
- [x] 首页：LampEffect 主视觉 + Text3d「KaneBlog」+ 分类筛选 + 3D 卡片文章流
- [x] 关于页五区域布局规范（后续页面复用基准）
- [x] 登录 / 注册页（SingularityBackground + 表单校验）
- [x] useAuth 登录态 + 路由守卫

### 阶段二：内容与社区页面 ✅ 已完成

- [x] 文章详情页：五区域布局、marked + hljs 红黑渲染管线、右侧目录交互区
- [x] 评论区（楼中楼）、点赞 / 收藏按钮（UI 态）
- [x] 友链页：复用五区域布局，GlareCard + AnimatedTestimonials
- [x] 个人页：资料编辑、头像上传、收藏列表、回复通知
- [x] 全局 toast、`.neon-scroll-area` 滚动条规范

### 阶段三：管理后台 + 编辑器 ✅ 已完成

- [x] AdminLayout：左侧菜单 + 右侧内容，朴素红黑 UI（低亮度、少特效）
- [x] 文章管理（筛选 / 置顶 / 发布下架 / 删除确认）、分类、标签、访客、设置五页
- [x] Markdown 编辑器（全屏独立页）：
  - [x] Vditor IR 即时渲染（类 Typora），红黑主题深度覆盖（CSS 变量 + IR 标记配色）
  - [x] 预览选项卡：文章页同款 marked 管线（读者最终视角），v-show 保活切换
  - [x] 设置面板：题图 / 分类 / 标签 / 摘要
  - [x] 图片上传：工具栏按钮 / 粘贴 / 拖拽统一走 `uploadApi.image`（目前 mock，objectURL + 模拟延迟）
- [x] 404 页 + catch-all 路由
- [x] API 层接口签名全量定义（`api/index.ts`，30+ 方法，页面尚未接通）

### 阶段四：数据闭环 + 联调准备 ⬜ 待做

当前页面数据均为组件内假数据，API 层只有签名。本阶段目标：所有页面改为统一调用 `api/index.ts`，先以 mock 实现支撑，后端就绪后仅替换 http 层指向。

- [ ] Mock 数据层：集中管理 mock 数据与延迟模拟（替代散落在各页面的假数据）
- [ ] 首页 / 文章页接通 articleApi（列表分页、详情、点赞收藏评论）
- [ ] 登录注册接通 authApi，useAuth 与后端 Token 协议对齐
- [ ] 个人页接通 userApi（头像、改名、改密、收藏、通知）
- [ ] 管理后台接通 adminApi（文章 / 分类 / 标签 / 访客 CRUD）
- [ ] 编辑器保存 / 发布闭环（草稿与发布状态流转，替换当前 toast 假动作）
- [ ] 全局加载 / 空 / 错误状态规范（配合 ApiError）

### 推迟项（明确不做，待后续排期）

- 移动端适配（当前仅桌面端）
- 文章预览页 `/preview/:id`（编辑器内预览选项卡已覆盖主要场景）
- SSR / SEO 优化（Vite SPA 方案暂不考虑）

---

## 关键设计决策与坑位记录

1. **编辑器内核选型**：对比 Vditor IR / Milkdown Crepe / Tiptap 后选定 **Vditor IR**——即时渲染最接近 Typora 体验，深色主题可通过 CSS 变量整体覆盖。
2. **Vditor 根类坑**：Vditor 把 `.vditor` / `.vditor--dark` 加在**挂载元素本身**，主题覆盖必须用同元素复合选择器（`.vditor-host.vditor--dark`），后代选择器静默失效；挂载元素内部的 `.vditor-toolbar` / `.vditor-reset` 仍可用后代选择器。
3. **全局唯一样式源**：滚动条、任务列表复选框等跨页面样式只在 `style.css` 定义一份，Vditor 编辑区（`.vditor-reset`）与渲染内容（`.markdown-body`）共用。
4. **上传统一入口**：`uploadApi.image(file)` 是全站唯一上传通道（题图 + 正文图片），mock → 真实接口只需改这一个函数体。
5. **编辑器独立于 AdminLayout**：写作需要全屏沉浸，编辑器走 `/admin/editor/:id?` 独立路由，借 `/admin` 前缀共享守卫。
6. **无 auto-import 约束**：所有 Vue API（ref / computed / watch 等）必须显式导入，vue-tsc 构建即门禁。

---

## 验证方式

- 构建门禁：`npm run build`（vue-tsc 类型检查 + Vite 产物构建）全绿
- 开发自测：`npm run dev`（默认 5173，占用时自动 5174）逐页走查
- 阶段四完成标准：断开所有组件内假数据，页面数据全部经由 `api/index.ts`；切换 mock / 真实后端不改动页面代码
