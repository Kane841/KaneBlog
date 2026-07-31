# 认证模块 详细设计文档

> 项目：个人博客系统 · 版本：v1.0 · 状态：草稿
>
> 关联文档：[PRD_个人博客系统_v1.md](../../current/modules/blog/PRD_个人博客系统_v1.md)

---

## 一、概述

认证模块是博客系统的身份基础层。它为管理员提供安全的登录入口，为访客提供注册和身份认证能力，同时作为其他所有模块（文章管理、互动、管理后台、前台展示）的前置鉴权依赖。

本文档覆盖：用户注册 / 登录 / 退出 / 身份获取、博主身份初始化、密码管理、JWT 认证流程、角色鉴权。

---

## 二、角色模型

### 2.1 角色定义

| 角色值 | 后端常量 | 说明 |
| :--- | :--- | :--- |
| 博主 | `ROLE_ADMIN` | 系统的唯一内容管理者，拥有全部管理权限 |
| 访客 | `ROLE_USER` | 已注册用户，可浏览文章、点赞、收藏、评论 |

### 2.2 角色分配规则

| 场景 | 角色 | 说明 |
| :--- | :--- | :--- |
| 新用户注册 | `ROLE_USER` | 所有新注册用户默认为访客角色 |
| 数据库 Seed | `ROLE_ADMIN` | 首次部署时通过种子脚本创建一个管理员账号 |
| 晋升操作 | `ROLE_ADMIN` | 博主可在管理后台将其他用户晋升为博主（v1 预留，用于未来开放申请流程） |

---

## 三、数据模型

### 3.1 用户表（`users`）

| 字段 | 类型 | 约束 | 说明 |
| :--- | :--- | :--- | :--- |
| id | BIGINT | PK, AUTO_INCREMENT | 用户唯一标识 |
| username | VARCHAR(50) | UNIQUE, NOT NULL | 用户名 |
| email | VARCHAR(100) | UNIQUE, NOT NULL | 邮箱 |
| password | VARCHAR(255) | NOT NULL | bcrypt 加密后的密码哈希 |
| role | VARCHAR(20) | NOT NULL, DEFAULT "ROLE_USER" | 角色（ROLE_ADMIN / ROLE_USER） |
| avatar_url | VARCHAR(500) | NULLABLE | 头像 URL |
| bio | VARCHAR(200) | NULLABLE | 个人简介 |
| created_at | DATETIME | NOT NULL | 注册时间 |
| updated_at | DATETIME | NOT NULL | 最后更新时间 |

### 3.2 唯一约束

- `username` 唯一索引
- `email` 唯一索引

### 3.3 索引策略

| 索引 | 字段 | 用途 |
| :--- | :--- | :--- |
| PRIMARY | id | 主键查询 |
| UK_username | username | 登录时按用户名查找，需去重 |
| UK_email | email | 登录时按邮箱查找，需去重 |

---

## 四、API 设计

### 4.1 接口总览

| 方法 | 路径 | 鉴权 | 说明 |
| :--- | :--- | :--- | :--- |
| POST | `/api/auth/register` | 无需 | 用户注册 |
| POST | `/api/auth/login` | 无需 | 用户登录 |
| POST | `/api/auth/logout` | 需要 | 退出登录 |
| GET | `/api/auth/me` | 需要 | 获取当前用户信息 |
| PUT | `/api/auth/me` | 需要 | 更新当前用户个人资料 |

### 4.2 注册（POST /api/auth/register）

**请求体：**

```json
{
  "username": "string (2-50字符，字母/数字/下划线)",
  "email": "string (合法邮箱格式)",
  "password": "string (6-128字符)"
}
```

**业务规则：**

- username 和 email 均须唯一，后端返回具体冲突字段
- 密码为明文，后端使用 bcrypt 加密后存储
- 注册成功后自动签发 JWT，返回 token 和用户信息
- 新注册用户默认角色为 `ROLE_USER`

**响应（201 Created）：**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "username": "test_user",
    "email": "test@example.com",
    "role": "ROLE_USER",
    "avatarUrl": null,
    "bio": null,
    "createdAt": "2026-07-27T10:00:00"
  }
}
```

**异常响应（409 Conflict）：**

```json
{
  "code": "DUPLICATE_USERNAME",
  "message": "该用户名已被注册"
}
```

```json
{
  "code": "DUPLICATE_EMAIL",
  "message": "该邮箱已被注册"
}
```

### 4.3 登录（POST /api/auth/login）

**请求体：**

```json
{
  "credential": "string (用户名或邮箱)",
  "password": "string"
}
```

**业务规则：**

- 后端自动检测 credential 格式：含 `@` 视为邮箱，否则视为用户名
- 密码与数据库 bcrypt 哈希比对
- 登录成功签发 JWT，有效期为 7 天
- 同一用户可以同时持有多个有效 Token（v1 不做单点登录限制）

**响应（200 OK）：**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "username": "test_user",
    "email": "test@example.com",
    "role": "ROLE_USER",
    "avatarUrl": null,
    "bio": null
  }
}
```

**异常响应（401 Unauthorized）：**

```json
{
  "code": "INVALID_CREDENTIALS",
  "message": "用户名或密码错误"
}
```

### 4.4 获取当前用户（GET /api/auth/me）

**请求头：** `Authorization: Bearer <token>`

**响应（200 OK）：**

```json
{
  "id": 1,
  "username": "test_user",
  "email": "test@example.com",
  "role": "ROLE_USER",
  "avatarUrl": null,
  "bio": null,
  "createdAt": "2026-07-27T10:00:00"
}
```

### 4.5 更新个人资料（PUT /api/auth/me）

**请求体（全部可选，仅传需要修改的字段）：**

```json
{
  "username": "string",
  "email": "string",
  "password": "string (修改密码时传入)",
  "avatarUrl": "string",
  "bio": "string"
}
```

### 4.6 JWT Token 格式

**Header：**

```json
{
  "alg": "HS256",
  "typ": "JWT"
}
```

**Payload：**

```json
{
  "sub": "1",
  "username": "test_user",
  "role": "ROLE_USER",
  "iat": 1721980800,
  "exp": 1722585600
}
```

- `sub`：用户 ID（字符串格式）
- `username`：用户名（避免每次查库）
- `role`：角色（用于接口级鉴权）
- `exp`：7 天

**签名：** HMAC-SHA256，密钥通过配置文件 `jwt.secret` 注入

---

## 五、后端架构设计

### 5.1 整体结构

```mermaid
flowchart LR
  subgraph Controller
    AuthController
  end

  subgraph Service
    AuthService
  end

  subgraph Security
    JwtProvider
    JwtAuthenticationFilter
    CustomUserDetailsService
    SecurityConfig
  end

  subgraph Repository
    UserRepository
  end

  subgraph Model
    User
  end

  AuthController --> AuthService
  AuthService --> UserRepository
  AuthService --> JwtProvider
  JwtProvider -->|读取| jwt_secret[application.yml]
  SecurityConfig --> JwtAuthenticationFilter
  JwtAuthenticationFilter --> JwtProvider
  SecurityConfig --> CustomUserDetailsService
  CustomUserDetailsService --> UserRepository
  UserRepository --> User
```

### 5.2 组件职责

| 组件 | 职责 |
| :--- | :--- |
| `AuthController` | 暴露 REST 接口，处理请求/响应映射 |
| `AuthService` | 注册逻辑、密码加密、登录校验、Token 签发 |
| `JwtProvider` | Token 生成、解析、验证；从 Payload 提取用户身份 |
| `JwtAuthenticationFilter` | OncePerRequestFilter，从 Authorization 头提取 Token、解析并设置 SecurityContext |
| `CustomUserDetailsService` | 实现 UserDetailsService，供 Spring Security 调用 |
| `SecurityConfig` | Spring Security 配置：SecurityFilterChain、CORS、CSRF、公共端点白名单 |
| `UserRepository` | JPA Repository，按 username 或 email 查询用户 |

### 5.3 JWT 认证过滤器流程

```
1. 请求进入 JwtAuthenticationFilter
2. 从 Authorization 请求头提取 Bearer Token
3. 若 Token 缺失 → 放行（后续由 SecurityConfig 控制哪些路径需要鉴权）
4. 若 Token 存在 → JwtProvider 解析并验证
   ├─ 签名验证失败 → 抛出异常，返回 401
   ├─ Token 过期 → 返回 401（expired），前端可选择性处理
   └─ 验证通过 → 从 Token 提取 userId + role
5. 注入 UsernamePasswordAuthenticationToken 到 SecurityContext
6. 后续接口通过 @PreAuthorize("hasRole('ADMIN')") 等方式鉴权
```

### 5.4 公共端点与保护端点

| 分类 | 路径 | 鉴权 |
| :--- | :--- | :--- |
| 公开 | `/api/auth/register`, `/api/auth/login` | 无需 |
| 用户 | `/api/auth/me`, `/api/auth/logout` | 任何登录用户 |
| 管理员 | `/api/admin/**` | 仅 `ROLE_ADMIN` |

---

## 六、前端设计

### 6.1 页面路由

| 路径 | 页面 | 说明 |
| :--- | :--- | :--- |
| `/login` | 登录页 | 访客或博主登录 |
| `/register` | 注册页 | 新用户注册 |
| (无独立页面) | | 退出直接清除前端状态，跳转首页 |

### 6.2 前端状态管理（Pinia Store）

```typescript
// stores/auth.ts
interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
}

// Actions:
login(credential, password): Promise<void>
register(username, email, password): Promise<void>
logout(): void               // 清除 token + user，跳转首页
fetchMe(): Promise<void>     // 页面刷新时通过 API 恢复用户状态
updateProfile(data): Promise<void>
```

### 6.3 Token 管理策略

| 事件 | 行为 |
| :--- | :--- |
| 登录/注册成功 | 将 Token 存入 Pinia + localStorage |
| 页面刷新 (Nuxt 初始化) | 从 localStorage 读取 Token → 调用 `GET /api/auth/me` 验证 |
| 每次 API 请求 | Axios 拦截器自动附加 `Authorization: Bearer <token>` |
| 退出登录 | 清除 localStorage 中的 Token + Pinia 状态 |
| 401 响应 | 拦截器捕获 → 清除 Token → 跳转登录页 |

### 6.4 Nuxt Route Middleware

```typescript
// middleware/auth.ts
// 需要登录才能访问的页面，如管理后台
export default defineNuxtRouteMiddleware((to) => {
  const auth = useAuthStore();
  if (!auth.isAuthenticated) {
    return navigateTo('/login');
  }
});

// middleware/admin.ts
// 仅博主可访问的页面
export default defineNuxtRouteMiddleware((to) => {
  const auth = useAuthStore();
  if (!auth.isAuthenticated || auth.user.role !== 'ROLE_ADMIN') {
    return navigateTo('/');
  }
});
```

### 6.5 登录/注册页面 UI 框架

- 使用 **Naive UI** 的 `NForm`、`NInput`、`NButton` 组件
- 表单校验规则由前端先做一次（用户名格式、密码长度、邮箱格式），后端再校验一次
- 注册成功或登录成功后自动跳转回来源页面

---

## 七、数据库 Seed 脚本（初始化管理员）

SQL 脚本（或 JPA `CommandLineRunner`）：

```sql
-- 密码: "admin123" (bcrypt 哈希值)
INSERT INTO users (username, email, password, role, created_at, updated_at)
VALUES ('admin', 'admin@blog.com',
        '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
        'ROLE_ADMIN', NOW(), NOW());
```

管理员账号信息写入环境变量或 `.env` 文件，种子脚本运行时读取，避免写死。

---

## 八、未来扩展预留

| 功能 | 扩展点 |
| :--- | :--- |
| Token 主动失效 | v2 引入 Redis，维护一个黑名单（token jti），JwtAuthenticationFilter 中查询 |
| 刷新 Token | 增加 POST /api/auth/refresh 端点，前端 Axios 拦截器自动重试 |
| 密码找回 | 增加 POST /api/auth/forgot-password + PUT /api/auth/reset-password，需邮件服务 |
| OAuth2 登录 | 增加 GitHub / Google 登录按钮，Spring Security OAuth2 Client |
| 多设备管理 | 设备 Token 表 + 设备列表管理页 |
| 登录安全 | 登录失败次数限制 + 验证码 |

---

## 九、验收标准

| 编号 | 场景 | 前置 | 操作 | 预期 |
| :--- | :--- | :--- | :--- | :--- |
| AC-A01 | 注册成功 | 未登录 | 填写合法用户名/邮箱/密码并提交 | 201，返回 Token + 用户信息，自动登录 |
| AC-A02 | 用户名重复 | 未登录 | 使用已存在的用户名注册 | 409，提示用户名已存在 |
| AC-A03 | 邮箱重复 | 未登录 | 使用已存在的邮箱注册 | 409，提示邮箱已存在 |
| AC-A04 | 登录成功（用户名） | 已注册 | 输入用户名 + 密码登录 | 200，返回 Token + 用户信息 |
| AC-A05 | 登录成功（邮箱） | 已注册 | 输入邮箱 + 密码登录 | 200，返回 Token + 用户信息 |
| AC-A06 | 登录失败 | 已注册 | 输入错误密码 | 401，提示用户名或密码错误 |
| AC-A07 | 获取当前用户 | 已登录 | 带 Token 访问 /api/auth/me | 200，返回当前用户信息 |
| AC-A08 | Token 过期 | Token 过期 | 带过期 Token 访问受保护接口 | 401 |
| AC-A09 | 未登录访问管理接口 | 无 Token | 访问 /api/admin/** | 401 或 403 |
| AC-A10 | 访客访问管理接口 | 访客 Token | 访问 /api/admin/** | 403 Forbidden |
