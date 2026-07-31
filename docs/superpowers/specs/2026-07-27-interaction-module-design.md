# 互动模块 详细设计文档

> 项目：个人博客系统 · 版本：v1.0 · 状态：草稿
>
> 关联文档：[PRD_个人博客系统_v1.md](../../current/modules/blog/PRD_个人博客系统_v1.md) · [认证模块设计](./2026-07-27-auth-module-design.md) · [文章模块设计](./2026-07-27-article-module-design.md)

---

## 一、概述

互动模块为博客提供读者与内容之间的连接能力。访客可以对文章表达态度（点赞）、收藏文章以便回顾（收藏），以及围绕文章内容展开讨论（评论）。

本文档覆盖：点赞/收藏/评论的数据库模型、API 设计、前端交互逻辑、文章详情页互动区域布局、"我的收藏"页面。

---

## 二、数据模型

### 2.1 点赞表（`likes`）

| 字段 | 类型 | 约束 | 说明 |
| :--- | :--- | :--- | :--- |
| id | BIGINT | PK, AUTO_INCREMENT | 唯一标识 |
| article_id | BIGINT | FK → articles.id, NOT NULL | 关联文章 |
| user_id | BIGINT | FK → users.id, NOT NULL | 点赞用户 |
| created_at | DATETIME | NOT NULL | 点赞时间 |

**唯一约束：** `(article_id, user_id)` 联合唯一——一个用户对一篇文章只能点赞一次。

### 2.2 收藏表（`bookmarks`）

| 字段 | 类型 | 约束 | 说明 |
| :--- | :--- | :--- | :--- |
| id | BIGINT | PK, AUTO_INCREMENT | 唯一标识 |
| article_id | BIGINT | FK → articles.id, NOT NULL | 关联文章 |
| user_id | BIGINT | FK → users.id, NOT NULL | 收藏用户 |
| created_at | DATETIME | NOT NULL | 收藏时间 |

**唯一约束：** `(article_id, user_id)` 联合唯一——一个用户对一篇文章只能收藏一次。

### 2.3 评论表（`comments`）

| 字段 | 类型 | 约束 | 说明 |
| :--- | :--- | :--- | :--- |
| id | BIGINT | PK, AUTO_INCREMENT | 唯一标识 |
| article_id | BIGINT | FK → articles.id, NOT NULL | 所属文章 |
| user_id | BIGINT | FK → users.id, NOT NULL | 评论者 |
| parent_id | BIGINT | FK → comments.id, NULLABLE | 父评论 ID（null 为顶级评论，非 null 为回复）|
| content | TEXT | NOT NULL | 评论内容（纯文本，不超过 500 字）|
| status | VARCHAR(20) | NOT NULL, DEFAULT "ACTIVE" | ACTIVE / DELETED（软删除）|
| created_at | DATETIME | NOT NULL | 创建时间 |
| updated_at | DATETIME | NOT NULL | 最后更新时间 |

**父评论删除策略：** 软删除（status = DELETED），content 替换为"[该评论已被删除]"，保留子评论结构不被破坏。

### 2.4 索引策略

| 索引 | 表 | 字段 | 用途 |
| :--- | :--- | :--- | :--- |
| UK_likes | likes | (article_id, user_id) | 防止重复点赞 |
| UK_bookmarks | bookmarks | (article_id, user_id) | 防止重复收藏 |
| IDX_likes_article | likes | article_id | 统计文章点赞数 |
| IDX_bookmarks_user | bookmarks | user_id | 查询用户收藏列表 |
| IDX_comments_article | comments | article_id | 按文章查评论 |
| IDX_comments_parent | comments | parent_id | 查询子评论 |

---

## 三、API 设计

### 3.1 接口总览

| 方法 | 路径 | 鉴权 | 说明 |
| :--- | :--- | :--- | :--- |
| PUT | `/api/articles/{id}/like` | 任意登录用户 | 切换点赞状态 |
| GET | `/api/articles/{id}/like/status` | 任意登录用户 | 查询当前用户点赞状态 |
| PUT | `/api/articles/{id}/bookmark` | 任意登录用户 | 切换收藏状态 |
| GET | `/api/articles/{id}/bookmark/status` | 任意登录用户 | 查询当前用户收藏状态 |
| GET | `/api/users/me/bookmarks` | 任意登录用户 | 我的收藏列表 |
| GET | `/api/articles/{id}/comments` | 无需 | 获取文章评论列表 |
| POST | `/api/articles/{id}/comments` | 任意登录用户 | 发表评论 |
| POST | `/api/articles/{id}/comments/{commentId}/replies` | 任意登录用户 | 回复评论 |
| DELETE | `/api/comments/{id}` | 评论作者 | 删除自己的评论 |
| GET | `/api/comments/{id}/replies` | 无需 | 获取某条评论的回复 |

### 3.2 点赞切换（PUT /api/articles/{id}/like）

**业务规则：**
- 若当前用户未点赞该文章 → 插入 likes 记录 → 返回 `{ "liked": true }`
- 若已点赞 → 删除 likes 记录 → 返回 `{ "liked": false }`
- 同时返回当前点赞总数

**响应：**

```json
{
  "liked": true,
  "likeCount": 42
}
```

### 3.3 收藏切换（PUT /api/articles/{id}/bookmark）

与点赞逻辑一致，返回：

```json
{
  "bookmarked": true,
  "bookmarkCount": 15
}
```

### 3.4 文章详情页互动状态（扩展已有接口）

`GET /api/articles/{id}` 响应中增加三个字段：

```json
{
  "id": 1,
  "title": "Spring Boot 入门指南",
  "...": "...",
  "likeCount": 42,
  "bookmarkCount": 15,
  "commentCount": 8,
  "isLiked": true,
  "isBookmarked": false
}
```

- `isLiked` / `isBookmarked`：当前登录用户的点赞/收藏状态，未登录时返回 `false`

### 3.5 文章列表互动计数（扩展已有接口）

`GET /api/articles` 列表响应中每篇文章增加：

```json
{
  "id": 1,
  "title": "...",
  "...": "...",
  "likeCount": 42,
  "bookmarkCount": 15,
  "commentCount": 8
}
```

### 3.6 我的收藏列表（GET /api/users/me/bookmarks）

**查询参数：** page, size

**响应：**

```json
{
  "content": [
    {
      "id": 1,
      "title": "Spring Boot 入门指南",
      "slug": "spring-boot-guide",
      "summary": "...",
      "coverImage": "...",
      "category": { "id": 1, "name": "后端" },
      "likeCount": 42,
      "commentCount": 8,
      "bookmarkedAt": "2026-07-25T10:00:00"
    }
  ],
  "totalElements": 15,
  "totalPages": 2,
  "number": 0,
  "size": 10
}
```

### 3.7 获取评论列表（GET /api/articles/{id}/comments）

**响应：**

```json
[
  {
    "id": 1,
    "user": { "id": 2, "username": "visitor1", "avatarUrl": null },
    "content": "写得很清楚，感谢分享！",
    "createdAt": "2026-07-25T10:00:00",
    "isDeleted": false,
    "replyCount": 2,
    "replies": [
      {
        "id": 3,
        "user": { "id": 1, "username": "admin", "avatarUrl": null },
        "content": "谢谢！有问题随时交流",
        "parentId": 1,
        "createdAt": "2026-07-25T11:00:00",
        "isDeleted": false
      }
    ]
  }
]
```

- 顶级评论列表按时间倒序排列
- 每个顶级评论最多返回 3 条回复，更多通过 "查看全部 N 条回复" 展开
- 软删除的评论 content 替换为 "[该评论已被删除]"，user 置空

### 3.8 发表评论（POST /api/articles/{id}/comments）

**请求体：**

```json
{
  "content": "写得很清楚，感谢分享！"
}
```

**校验：**
- content 不能为空
- content 不超过 500 字
- 仅已发布的文章可发表评论

**响应（201 Created）：**

```json
{
  "id": 1,
  "user": { "id": 2, "username": "visitor1" },
  "content": "写得很清楚，感谢分享！",
  "createdAt": "2026-07-25T10:00:00",
  "replyCount": 0,
  "replies": []
}
```

### 3.9 回复评论（POST /api/articles/{id}/comments/{commentId}/replies）

**请求体：**

```json
{
  "content": "谢谢你的反馈！"
}
```

后端自动将 `parent_id` 设为 `commentId`。

**校验同评论**，额外限制：回复目标为已删除评论时返回 404。

### 3.10 删除评论（DELETE /api/comments/{id}）

- 仅评论作者可删除
- 软删除：`status = DELETED`，content 替换
- 子评论保留，不受影响

---

## 四、前端设计

### 4.1 文章详情页互动区域布局

```
┌─────────────────────────────────────┐
│  [文章正文]                          │
│  ...                                │
│                                     │
├─────────────────────────────────────┤
│  互动操作栏                          │
│                                     │
│  [♥ 42]      [🔖 15]    [💬 8]     │
│   点赞         收藏       评论        │
│                                     │
├─────────────────────────────────────┤
│  评论区                              │
│                                     │
│  ── 评论输入框 ─────────────────    │
│  │ [写点什么...]  [发表]        │     │
│  ──────────────────────────────    │
│                                     │
│  用户1 · 2小时前                     │
│  写得很清楚，感谢分享！               │
│  [回复]                             │
│                                     │
│    ├── 博主 · 1小时前               │
│    │   谢谢！有问题随时交流           │
│    │   [回复]                       │
│    │                                │
│    └── 用户2 · 30分钟前             │
│         我也学到了！                  │
│          [回复]                     │
│                                     │
└─────────────────────────────────────┘
```

### 4.2 前端状态管理（Pinia Store）

```typescript
// stores/interaction.ts
interface InteractionState {
  // 文章详情页缓存：articleId → interaction status
  likeStatus: Map<number, { liked: boolean; count: number }>;
  bookmarkStatus: Map<number, { bookmarked: boolean; count: number }>;
}
```

- 文章列表页不缓存每篇文章的交互状态
- 文章详情页进入时调用 GET /api/articles/{id} 获取完整状态（含 isLiked / isBookmarked）
- 点赞/收藏操作后直接本地更新状态，不等待重新拉取

### 4.3 交互行为

| 操作 | 用户动作 | 前端行为 | 后端 |
| :--- | :--- | :--- | :--- |
| 点赞 | 点击 ♥ 按钮 | 立即切换填充/空心状态，数字 +/-1 | PUT /api/articles/{id}/like |
| 收藏 | 点击 🔖 按钮 | 立即切换填充/空心状态，数字 +/-1 | PUT /api/articles/{id}/bookmark |
| 发表评论 | 输入内容后点击发表 | 按钮 loading，成功后追加到评论区顶部 | POST /api/articles/{id}/comments |
| 回复评论 | 点击某条评论的回复按钮 | 输入框聚焦并显示"回复 @用户名" | POST /api/articles/{id}/comments/{id}/replies |
| 删除评论 | 自己评论的删除按钮 | 确认弹窗，删除后内容替换为灰色提示 | DELETE /api/comments/{id} |

**错误处理：**
- 点赞/收藏操作失败 → 恢复状态到操作前，弹出 Toast 提示
- 发表评论失败 → 保留输入框内容，提示错误

### 4.4 "我的收藏"页面

| 区域 | 内容 |
| :--- | :--- |
| 页面标题 | "我的收藏" |
| 文章列表 | 与首页相同样式的文章卡片，每张卡片右下角显示收藏时间 |
| 空状态 | "还没有收藏过文章" |
| 取消收藏 | 卡片右下角或 hover 显示取消收藏按钮 |

**路由：** `/bookmarks`，需登录

---

## 五、未来扩展预留

| 功能 | 扩展点 |
| :--- | :--- |
| 评论富文本 | content 改为支持 Markdown 子集（粗体/链接/代码）|
| @提及通知 | 评论中提到 @username 时发送站内通知 |
| 评论排序 | 增加"按时间/按热度"排序选项 |
| 点赞通知 | 文章被点赞时通知博主 |
| 收藏分类 | 允许用户对收藏的文章分组管理 |
| 踩 | 增加"不喜欢"计数器（需考虑设计）|

---

## 六、验收标准

| 编号 | 场景 | 前置 | 操作 | 预期 |
| :--- | :--- | :--- | :--- | :--- |
| AC-C01 | 点赞文章 | 登录，在文章详情页 | 点击点赞按钮 | 按钮变高亮，点赞数 +1 |
| AC-C02 | 取消点赞 | 已点赞 | 再次点击点赞按钮 | 按钮恢复空心，点赞数 -1 |
| AC-C03 | 收藏文章 | 登录，在文章详情页 | 点击收藏按钮 | 按钮变高亮，收藏数 +1 |
| AC-C04 | 取消收藏 | 已收藏 | 再次点击收藏按钮 | 按钮恢复空心，收藏数 -1 |
| AC-C05 | 发表评论 | 登录，文章已发布 | 输入内容并发表 | 评论出现在评论区顶部 |
| AC-C06 | 回复评论 | 登录 | 点击回复，输入内容并提交 | 回复出现在父评论下方 |
| AC-C07 | 删除自己的评论 | 已登录，是评论作者 | 点击删除并确认 | 评论内容变为灰色删除文本 |
| AC-C08 | 我的收藏 | 有收藏记录 | 访问 /bookmarks | 展示已收藏的文章列表 |
| AC-C09 | 未登录不可互动 | 未登录 | 点击点赞/收藏/发表评论 | 跳转登录页或弹窗提示 |
| AC-C10 | 评论超长 | 登录 | 输入超过 500 字并提交 | 前端拦截或后端返回 400 |
