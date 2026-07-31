# 文章模块 详细设计文档

> 项目：个人博客系统 · 版本：v1.0 · 状态：草稿
>
> 关联文档：[PRD_个人博客系统_v1.md](../../current/modules/blog/PRD_个人博客系统_v1.md) · [认证模块设计](./2026-07-27-auth-module-design.md)

---

## 一、概述

文章模块是博客系统的核心内容模块。它覆盖从创作到展示的完整链路：博主通过 Markdown 编辑器撰写文章、管理草稿和发布；访客通过文章详情页阅读内容。

本文档覆盖：Markdown 编辑器设计、文章 CRUD 接口、草稿→预览→发布流程、文章详情页渲染、标签/分类体系、文章管理后台、图片上传。

---

## 二、数据模型

### 2.1 文章表（`articles`）

| 字段 | 类型 | 约束 | 说明 |
| :--- | :--- | :--- | :--- |
| id | BIGINT | PK, AUTO_INCREMENT | 文章唯一标识 |
| title | VARCHAR(200) | NOT NULL | 文章标题 |
| slug | VARCHAR(300) | UNIQUE, NOT NULL | URL 友好标识（如 "how-to-use-spring-boot"）|
| content | TEXT | NOT NULL | Markdown 正文 |
| summary | VARCHAR(500) | NULLABLE | 文章摘要，为空时自动截取正文前 200 字 |
| cover_image | VARCHAR(500) | NULLABLE | 题图 URL，未设置时使用默认题图 |
| category_id | BIGINT | FK → categories.id, NULLABLE | 所属分类 |
| author_id | BIGINT | FK → users.id, NOT NULL | 作者 ID（博主）|
| status | VARCHAR(20) | NOT NULL, DEFAULT "DRAFT" | 文章状态（DRAFT / PUBLISHED）|
| is_pinned | BOOLEAN | NOT NULL, DEFAULT FALSE | 是否置顶 |
| reading_count | BIGINT | NOT NULL, DEFAULT 0 | 阅读量（PV）|
| published_at | DATETIME | NULLABLE | 发布时间 |
| created_at | DATETIME | NOT NULL | 创建时间 |
| updated_at | DATETIME | NOT NULL | 最后更新时间 |

### 2.2 分类表（`categories`）

| 字段 | 类型 | 约束 | 说明 |
| :--- | :--- | :--- | :--- |
| id | BIGINT | PK, AUTO_INCREMENT | 分类唯一标识 |
| name | VARCHAR(50) | UNIQUE, NOT NULL | 分类名称（如"后端"、"前端"）|
| slug | VARCHAR(100) | UNIQUE, NOT NULL | URL 友好标识 |
| description | VARCHAR(200) | NULLABLE | 分类描述 |

### 2.3 标签表（`tags`）

| 字段 | 类型 | 约束 | 说明 |
| :--- | :--- | :--- | :--- |
| id | BIGINT | PK, AUTO_INCREMENT | 标签唯一标识 |
| name | VARCHAR(50) | UNIQUE, NOT NULL | 标签名称 |
| slug | VARCHAR(100) | UNIQUE, NOT NULL | URL 友好标识 |

### 2.4 文章-标签关联表（`article_tags`）

| 字段 | 类型 | 约束 | 说明 |
| :--- | :--- | :--- | :--- |
| article_id | BIGINT | FK → articles.id, PK | 文章 ID |
| tag_id | BIGINT | FK → tags.id, PK | 标签 ID |

### 2.5 Slug 生成规则

- 由文章标题自动生成（中文标题先转拼音或使用英文标题）
- 规则：全小写、空格替换为连字符、去除特殊字符
- 后端保证唯一性：若 slug 已存在，附加数字后缀（`how-to-use-spring-boot-1`）

---

## 三、API 设计

### 3.1 文章 CRUD 接口

| 方法 | 路径 | 鉴权 | 说明 |
| :--- | :--- | :--- | :--- |
| GET | `/api/articles` | 无需 | 已发布文章列表（访客）|
| GET | `/api/articles?status=DRAFT` | ROLE_ADMIN | 草稿列表（博主）|
| GET | `/api/articles/{id}` | 无需 | 文章详情（已发布）|
| GET | `/api/articles/{id}/preview` | ROLE_ADMIN | 文章预览（含草稿）|
| POST | `/api/articles` | ROLE_ADMIN | 新建文章 |
| PUT | `/api/articles/{id}` | ROLE_ADMIN | 更新文章 |
| DELETE | `/api/articles/{id}` | ROLE_ADMIN | 删除文章 |
| PATCH | `/api/articles/{id}/pin` | ROLE_ADMIN | 切换置顶状态 |
| PATCH | `/api/articles/{id}/publish` | ROLE_ADMIN | 发布草稿 |
| PATCH | `/api/articles/{id}/unpublish` | ROLE_ADMIN | 下架文章（转为草稿）|

### 3.2 文章列表（GET /api/articles）

**查询参数：**

| 参数 | 类型 | 说明 |
| :--- | :--- | :--- |
| page | Integer | 页码（从 0 开始），默认 0 |
| size | Integer | 每页条数，默认 10 |
| categoryId | Long | 按分类筛选 |
| tagId | Long | 按标签筛选 |
| status | String | DRAFT / PUBLISHED（仅博主可用）|
| sort | String | 排序字段，默认 `publishedAt,desc` |

**响应（分页包裹）：**

```json
{
  "content": [
    {
      "id": 1,
      "title": "Spring Boot 入门指南",
      "slug": "spring-boot-guide",
      "summary": "这是一篇关于 Spring Boot 的入门文章...",
      "coverImage": "/uploads/covers/default.jpg",
      "category": { "id": 1, "name": "后端", "slug": "backend" },
      "tags": [{ "id": 1, "name": "Spring Boot", "slug": "spring-boot" }],
      "readingCount": 128,
      "isPinned": true,
      "publishedAt": "2026-07-20T10:00:00",
      "createdAt": "2026-07-20T10:00:00"
    }
  ],
  "totalElements": 25,
  "totalPages": 3,
  "number": 0,
  "size": 10
}
```

### 3.3 文章详情（GET /api/articles/{id}）

访客访问时返回已发布文章内容+阅读量+1；草稿仅博主可访问。

```json
{
  "id": 1,
  "title": "Spring Boot 入门指南",
  "slug": "spring-boot-guide",
  "content": "# Spring Boot 入门指南\n\n## 环境搭建\n...",
  "summary": "这是一篇关于 Spring Boot 的入门文章...",
  "coverImage": "/uploads/covers/default.jpg",
  "category": { "id": 1, "name": "后端", "slug": "backend" },
  "tags": [{ "id": 1, "name": "Spring Boot", "slug": "spring-boot" }],
  "readingCount": 129,
  "isPinned": true,
  "status": "PUBLISHED",
  "publishedAt": "2026-07-20T10:00:00",
  "createdAt": "2026-07-20T10:00:00",
  "updatedAt": "2026-07-25T14:00:00"
}
```

### 3.4 文章预览（GET /api/articles/{id}/preview）

与详情接口相同，但：
- 仅博主可访问
- 草稿状态也可查看
- 不增加阅读量

### 3.5 新建文章（POST /api/articles）

**请求体：**

```json
{
  "title": "Spring Boot 入门指南",
  "content": "# Spring Boot 入门指南\n\n...",
  "summary": null,
  "coverImage": null,
  "categoryId": 1,
  "tagIds": [1, 2],
  "status": "DRAFT"
}
```

- `status` 初始为 `DRAFT`，博主也可选择直接 `PUBLISHED`
- `summary` 为空时由后端自动截取正文前 200 字
- `coverImage` 为空时使用默认题图
- 后端自动生成 slug

### 3.6 图片上传（POST /api/uploads/image）

| 方法 | 路径 | 鉴权 | 说明 |
| :--- | :--- | :--- | :--- |
| POST | `/api/uploads/image` | ROLE_ADMIN | 上传图片 |

**请求：** `multipart/form-data`，字段名 `file`

**响应（201 Created）：**

```json
{
  "url": "/uploads/2026/07/27/abc123.jpg",
  "filename": "abc123.jpg",
  "size": 102400
}
```

支持格式：JPG / PNG / GIF，单张不超过 10MB。

### 3.7 分类与标签管理接口

| 方法 | 路径 | 鉴权 | 说明 |
| :--- | :--- | :--- | :--- |
| GET | `/api/categories` | 无需 | 分类列表（含文章数）|
| POST | `/api/categories` | ROLE_ADMIN | 新建分类 |
| PUT | `/api/categories/{id}` | ROLE_ADMIN | 编辑分类 |
| DELETE | `/api/categories/{id}` | ROLE_ADMIN | 删除分类 |
| GET | `/api/tags` | 无需 | 标签列表（含文章数）|
| POST | `/api/tags` | ROLE_ADMIN | 新建标签 |
| DELETE | `/api/tags/{id}` | ROLE_ADMIN | 删除标签 |

分类/标签名称和 slug 均需唯一；slug 由名称自动生成。

---

## 四、编辑器设计

### 4.1 技术选型

| 组件 | 版本 | 说明 |
| :--- | :--- | :--- |
| md-editor-v3 | latest | Markdown 编辑器核心 |
| Naive UI | latest | 工具栏按钮、弹窗、表单等基础 UI |

### 4.2 编辑器工具栏

- 粗体 / 斜体 / 删除线 / 标题（H1-H4）
- 有序列表 / 无序列表 / 任务列表
- 代码块 / 行内代码
- 引用 / 分割线 / 表格
- 图片上传（触发 onUploadImg 回调）
- 链接插入
- 撤销 / 重做
- 全屏编辑

### 4.3 图片上传流程

```
操作：在编辑器中粘贴截图 / 拖入图片文件 / 点击图片按钮选择文件
          │
          ▼
md-editor-v3 触发 onUploadImg 回调
          │
          ▼
前端将 File 对象 POST → /api/uploads/image
          │
          ▼
后端保存图片到服务器 /uploads/{yyyy}/{MM}/{dd}/ 目录
返回图片 URL
          │
          ▼
编辑器自动在光标位置插入 ```![alt](url)``` 语法
```

### 4.4 编辑器界面布局

编辑器页面由三块区域组成：

`	ext
┌─────────────────────────────────────────────────┐
│  [文章标题输入框]                                  │
├──────────────────────┬──────────────────────────┤
│                      │  文章设置（右侧面板）       │
│                      │  ┌──────────────────────┐│
│                      │  │ 分类：[下拉选择器]     ││
│    Markdown 正文      │  │ 标签：[标签输入框]    ││
│                      │  │ 题图：[图片上传按钮]   ││
│    (md-editor-v3)    │  ├──────────────────────┤│
│                      │  │                      ││
│                      │  │ 文章摘要              ││
│                      │  │ [textarea]           ││
│                      │  │ 留空则发布时自动取     ││
│                      │  │ 正文前 200 字         ││
│                      │  └──────────────────────┘│
├──────────────────────┴──────────────────────────┤
│  [保存草稿]  [预览]  [发布]                      │
└─────────────────────────────────────────────────┘
`

**右侧面板各组件：**

| 组件 | UI 类型 | 说明 |
| :--- | :--- | :--- |
| 分类选择 | Naive UI NSelect | 下拉选择已有分类，单选 |
| 标签输入 | Naive UI NSelect 可创建模式 | 支持多选，输入新名称时自动创建标签 |
| 题图上传 | Naive UI NUpload | 上传后显示缩略图预览，支持删除替换 |
| 摘要编辑 | Naive UI NInput textarea | 手动编写文章摘要 |

**摘要交互规则：**

| 场景 | 行为 |
| :--- | :--- |
| 博主手动填写摘要 | 保存时以填写内容为准 |
| 留空不填 | 发布时后端自动截取正文纯文本前 200 字 |
| 已自动生成后又手动填写 | 手动内容覆盖自动生成的摘要 |
| 编辑时修改正文 | 不自动更新已手动填写的摘要 |
### 4.5 编辑器内预览

- 位于编辑器顶部选项卡中，切换「编辑」/「预览」模式
- 预览模式完全禁用编辑，使用文章已有数据渲染最终效果
- 预览模式下顶部显示悬浮提示条："预览模式 · 点击「返回编辑」继续修改"

### 4.6 独立预览页（`/preview/{id}`）

- 路由受 Nuxt `auth` + `admin` 中间件保护，仅博主可访问
- 仅渲染 Markdown 正文 + 标题，不显示评论区、侧边栏等无关元素
- 页面顶部有一个固定导航栏：「← 返回编辑」和「发布」按钮
- 预览 URL 不可被访客直接访问

---

## 五、前端页面路由

| 路径 | 页面 | 说明 |
| :--- | :--- | :--- |
| `/` | 首页 | 文章流，分类/标签筛选 |
| `/post/{year}/{slug}` | 文章详情页 | 访客阅读入口 |
| `/editor/new` | 新建文章 | 管理员专属 |
| `/editor/{id}` | 编辑文章 | 管理员专属 |
| `/preview/{id}` | 预览文章 | 管理员专属 |
| `/admin/articles` | 文章管理后台 | 管理员专属 |

### 5.1 文章详情页（`/post/{year}/{slug}`）

| 组件区域 | 内容 |
| :--- | :--- |
| 题图 | 文章封面图（全宽 or 约束宽度）|
| 文章头部 | 标题、分类、标签列表、发布时间、阅读量 |
| 正文 | Markdown 渲染内容（由 md-editor-v3 渲染器或 Nuxt Content 渲染）|
| 互动区 | 点赞 / 收藏按钮 + 评论区（互动模块）|
| 底部导航 | 上一篇 / 下一篇（可选）|

### 5.2 文章管理后台（`/admin/articles`）

| 组件区域 | 内容 |
| :--- | :--- |
| 筛选工具栏 | 状态（全部/草稿/已发布）、分类下拉选择、搜索框 |
| 文章卡片列表 | 卡片式布局，每卡片显示：题图缩略、标题、分类、标签、状态标签、阅读量、时间、操作按钮 |
| 操作 | 编辑（跳编辑器）/ 置顶切换 / 删除（确认弹窗）/ 发布/下架 |

---

## 六、默认摘要与默认题图策略

### 6.1 默认摘要

- 触发条件：`summary` 为空且 `status` 切换为 `PUBLISHED` 时
- 算法：截取 `content` 剔除 Markdown 语法后的纯文本前 **200 个字符**
- 若内容不足 200 字符，取全部
- 摘要末尾若截断，自动添加 `...`

### 6.2 默认题图

- 触发条件：`coverImage` 为空时
- v1 使用一张固定的默认题图，存放于 `/images/default-cover.jpg`
- 后续版本支持根据分类自动匹配不同默认题图

---

## 七、前端状态管理（Pinia Store）

```typescript
// stores/article.ts
interface ArticleState {
  editorContent: {
    title: string;
    content: string;
    categoryId: number | null;
    tagIds: number[];
    coverImage: string | null;
    summary: string | null;
  };
}
```

`editorContent` 仅在编辑器页面使用，离开时不清除（防止意外导航丢失内容），发布或保存成功后清除。

---

## 八、未来扩展预留

| 功能 | 扩展点 |
| :--- | :--- |
| RSS Feed | 增加 GET /api/feed/rss 端点，从 articles 表取已发布文章 |
| 系列专栏 | 增加 series 表，articles 增加 series_id 和 series_order 字段 |
| SEO 优化 | 文章详情页增加 meta description、Open Graph、JSON-LD |
| 文章搜索 | 接入 Elasticsearch 或 PostgreSQL 全文检索 |
| 文章版本历史 | 增加 article_versions 表，每次编辑保存快照 |
| 题图推荐 | 根据文章内容自动生成题图（AI 或 Unsplash API）|
| 自定义 slug | 允许博主手动编辑 slug |

---

## 九、验收标准

| 编号 | 场景 | 前置 | 操作 | 预期 |
| :--- | :--- | :--- | :--- | :--- |
| AC-B01 | 新建草稿 | 博主已登录 | 填写标题+正文，点击保存 | 文章保存为 DRAFT 状态 |
| AC-B02 | 编辑器预览 | 正在编辑 | 切换到预览模式 | 显示当前内容的 Markdown 渲染效果 |
| AC-B03 | 独立预览页 | 草稿已保存 | 点击预览按钮 | 跳转 /preview/{id}，显示渲染内容 |
| AC-B04 | 预览页返回编辑 | 在预览页 | 点击返回编辑 | 跳回 /editor/{id}，内容保留 |
| AC-B05 | 发布文章 | 草稿已就绪 | 点击发布按钮 | 状态变为 PUBLISHED，slug 生成 |
| AC-B06 | 访客看文章 | 文章已发布 | 访问 /post/2026/slug | 文章正常渲染，阅读量 +1 |
| AC-B07 | 拖图上传 | 编辑器中 | 拖入图片 | 图片自动上传并插入 Markdown |
| AC-B08 | 设置分类 | 编辑中 | 选择分类 | 分类关联到文章 |
| AC-B09 | 设置标签 | 编辑中 | 选择/输入标签 | 标签关联到文章 |
| AC-B10 | 置顶文章 | 管理后台 | 点击置顶按钮 | 文章 is_pinned = true，首页排最前 |
| AC-B11 | 筛选文章 | 管理后台 | 选择状态+分类 | 文章列表按条件筛选 |
| AC-B12 | 访客访问预览页 | 访客 Token | 访问 /preview/{id} | 403 或重定向首页 |


