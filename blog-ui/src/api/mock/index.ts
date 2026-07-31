// ==================================================================
// 集中 Mock 数据层：路由分发器
// http.ts 在发起真实 fetch 前调用 mockDispatch，命中路由则直接返回内存数据。
// 后端就绪后把 MOCK_ENABLED 置 false，所有请求自动走真实接口，页面代码零改动。
// ==================================================================
import { ApiError } from '../http'
import type { ArticleSummary, AdminArticle, PageResult, CommentFloor } from '../index'
import { db, session, nextId, AVATAR_GUEST, type MockArticle } from './db'

/** mock 总开关：后端就绪后置 false 即整体切换到真实接口 */
const MOCK_ENABLED = true

type Params = Record<string, string | number | boolean | undefined>

export interface MockResult {
  /** 是否命中 mock 路由；未命中时 http 层继续走真实 fetch */
  handled: boolean
  data?: unknown
}

const HIT = (data?: unknown): MockResult => ({ handled: true, data })
const MISS: MockResult = { handled: false }

/** 模拟网络延迟 */
function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function now(): string {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

function today(): string {
  return now().slice(0, 10)
}

function toSummary(a: MockArticle): ArticleSummary {
  const { id, title, summary, cover, category, tags, publishedAt, views, pinned } = a
  return { id, title, summary, cover, category, tags, publishedAt, views, pinned }
}

function toAdmin(a: MockArticle): AdminArticle {
  return { ...toSummary(a), status: a.status }
}

function findArticle(id: number): MockArticle {
  const a = db.articles.find((x) => x.id === id)
  if (!a) throw new ApiError(404, '文章不存在或已被删除')
  return a
}

function paginate<T>(list: T[], page: number, pageSize: number): PageResult<T> {
  return {
    list: list.slice((page - 1) * pageSize, page * pageSize),
    total: list.length,
    page,
    pageSize,
  }
}

/** 评论者身份：已登录用登录身份，否则游客 */
function commenter() {
  return {
    author: session.user?.name ?? '游客',
    avatar: session.user?.avatar ?? AVATAR_GUEST,
  }
}

/** 分类/标签的文章数按内存文章实时统计 */
function countByCategory(name: string): number {
  return db.articles.filter((a) => a.category === name).length
}
function countByTag(name: string): number {
  return db.articles.filter((a) => a.tags.includes(name)).length
}

// ==================== 各域处理器 ====================

function handleAuth(method: string, seg: string[], body: any): MockResult {
  // POST /auth/login
  if (method === 'POST' && seg[1] === 'login') {
    const { account, password } = body as { account: string; password: string }
    const acc = db.accounts.find((x) => x.email === account || x.name === account)
    if (!acc || acc.password !== password) throw new ApiError(401, '账号或密码错误')
    session.user = acc
    const { password: _, ...user } = acc
    return HIT({ token: `mock-token-${acc.id}`, user })
  }
  // POST /auth/register
  if (method === 'POST' && seg[1] === 'register') {
    const { name, email, password } = body as { name: string; email: string; password: string }
    if (db.accounts.some((x) => x.email === email)) throw new ApiError(409, '该邮箱已被注册')
    if (db.accounts.some((x) => x.name === name)) throw new ApiError(409, '该用户名已被占用')
    const acc = {
      id: nextId.account++,
      name,
      email,
      avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
      role: 'USER' as const,
      password,
    }
    db.accounts.push(acc)
    session.user = acc
    const { password: _, ...user } = acc
    return HIT({ token: `mock-token-${acc.id}`, user })
  }
  // POST /auth/logout
  if (method === 'POST' && seg[1] === 'logout') {
    session.user = null
    return HIT()
  }
  // PUT /auth/me（管理后台设置页更新资料）
  if (method === 'PUT' && seg[1] === 'me') {
    const { name, email } = body as { name: string; email: string; bio: string }
    if (session.user) {
      session.user.name = name
      session.user.email = email
    }
    return HIT()
  }
  return MISS
}

function handleArticles(method: string, seg: string[], params: Params, body: any): MockResult {
  // GET /articles（前台列表：仅已发布，置顶优先 + 时间倒序）
  if (method === 'GET' && seg.length === 1) {
    const page = Number(params.page ?? 1)
    const pageSize = Number(params.pageSize ?? 6)
    const categories = params.categories ? String(params.categories).split(',').filter(Boolean) : []
    const tags = params.tags ? String(params.tags).split(',').filter(Boolean) : []
    const keyword = params.keyword ? String(params.keyword).trim().toLowerCase() : ''
    const year = params.year ? Number(params.year) : undefined
    const month = params.month ? Number(params.month) : undefined

    let list = db.articles.filter((a) => a.status === 'published')
    if (categories.length) list = list.filter((a) => categories.includes(a.category))
    if (tags.length) list = list.filter((a) => tags.every((t) => a.tags.includes(t)))
    if (keyword) {
      list = list.filter(
        (a) => a.title.toLowerCase().includes(keyword) || a.summary.toLowerCase().includes(keyword),
      )
    }
    if (year) list = list.filter((a) => a.publishedAt.startsWith(String(year)))
    if (year && month) {
      const ym = `${year}-${String(month).padStart(2, '0')}`
      list = list.filter((a) => a.publishedAt.startsWith(ym))
    }
    list = [...list].sort((x, y) => Number(y.pinned) - Number(x.pinned) || y.publishedAt.localeCompare(x.publishedAt))
    return HIT(paginate(list.map(toSummary), page, pageSize))
  }

  const id = Number(seg[1])
  // GET /articles/:id（详情，阅读量 +1）
  if (method === 'GET' && seg.length === 2) {
    const a = findArticle(id)
    if (a.status !== 'published') throw new ApiError(404, '文章不存在或已被删除')
    a.views += 1
    return HIT({ ...toSummary(a), content: a.content, author: a.author, avatar: a.authorAvatar })
  }
  // GET /articles/:id/interaction
  if (method === 'GET' && seg[2] === 'interaction') {
    const a = findArticle(id)
    return HIT({ liked: a.liked, likeCount: a.likeCount, favorited: a.favorited, favoriteCount: a.favoriteCount })
  }
  // POST /articles/:id/like
  if (method === 'POST' && seg[2] === 'like') {
    const a = findArticle(id)
    a.liked = !a.liked
    a.likeCount += a.liked ? 1 : -1
    return HIT({ liked: a.liked, count: a.likeCount })
  }
  // POST /articles/:id/favorite（同步个人页收藏列表）
  if (method === 'POST' && seg[2] === 'favorite') {
    const a = findArticle(id)
    a.favorited = !a.favorited
    a.favoriteCount += a.favorited ? 1 : -1
    if (a.favorited) db.favorites.unshift(id)
    else db.favorites = db.favorites.filter((x) => x !== id)
    return HIT({ favorited: a.favorited, count: a.favoriteCount })
  }
  // GET /articles/:id/comments
  if (method === 'GET' && seg[2] === 'comments') {
    return HIT(db.comments[id] ?? [])
  }
  // POST /articles/:id/comments（发评论/楼中楼回复，返回最新列表）
  if (method === 'POST' && seg[2] === 'comments') {
    const { content, floorId, replyTo } = body as { content: string; floorId?: number; replyTo?: string }
    const floors: CommentFloor[] = (db.comments[id] ??= [])
    const who = commenter()
    if (floorId !== undefined) {
      const floor = floors.find((f) => f.id === floorId)
      if (!floor) throw new ApiError(404, '回复的楼层不存在')
      floor.replies.push({ id: nextId.comment++, ...who, time: now(), content, replyTo })
    } else {
      floors.unshift({ id: nextId.comment++, ...who, time: now(), content, replies: [] })
    }
    return HIT(floors)
  }
  return MISS
}

function handleUser(method: string, seg: string[], body: any): MockResult {
  // POST /user/avatar（FormData 上传头像）
  if (method === 'POST' && seg[1] === 'avatar') {
    const file = body instanceof FormData ? (body.get('file') as File | null) : null
    if (!file) throw new ApiError(400, '未选择头像文件')
    const avatar = URL.createObjectURL(file)
    if (session.user) session.user.avatar = avatar
    return HIT({ avatar })
  }
  // PUT /user/name
  if (method === 'PUT' && seg[1] === 'name') {
    const { name } = body as { name: string }
    if (db.accounts.some((x) => x.name === name && x !== session.user)) throw new ApiError(409, '该用户名已被占用')
    if (session.user) session.user.name = name
    return HIT()
  }
  // PUT /user/password
  if (method === 'PUT' && seg[1] === 'password') {
    const { oldPwd, newPwd } = body as { oldPwd: string; newPwd: string }
    if (session.user && session.user.password !== oldPwd) throw new ApiError(400, '当前密码不正确')
    if (session.user) session.user.password = newPwd
    return HIT()
  }
  // GET /user/favorites
  if (method === 'GET' && seg[1] === 'favorites' && seg.length === 2) {
    const list = db.favorites
      .map((id) => db.articles.find((a) => a.id === id))
      .filter((a): a is MockArticle => !!a)
      .map(toSummary)
    return HIT(list)
  }
  // DELETE /user/favorites/:id
  if (method === 'DELETE' && seg[1] === 'favorites') {
    const id = Number(seg[2])
    db.favorites = db.favorites.filter((x) => x !== id)
    const a = db.articles.find((x) => x.id === id)
    if (a?.favorited) {
      a.favorited = false
      a.favoriteCount -= 1
    }
    return HIT()
  }
  // GET /user/replies
  if (method === 'GET' && seg[1] === 'replies') {
    return HIT(db.replyNotices)
  }
  return MISS
}

function handleFriends(method: string, seg: string[], body: any): MockResult {
  // GET /friends
  if (method === 'GET' && seg.length === 1) return HIT(db.friends)
  // POST /friends/apply
  if (method === 'POST' && seg[1] === 'apply') {
    const bodyData = body as { name: string; url: string; avatar: string; message: string }
    db.friendApplications.push({
      id: nextId.friendApplication++,
      ...bodyData,
      status: 'pending',
      createdAt: now(),
    })
    return HIT()
  }
  return MISS
}

function handleCategories(method: string, seg: string[], body: any): MockResult {
  // GET /categories
  if (method === 'GET' && seg.length === 1) {
    return HIT(db.categories.map((c) => ({ ...c, articleCount: countByCategory(c.name) })))
  }
  // POST /categories
  if (method === 'POST' && seg.length === 1) {
    const { name, description } = body as { name: string; description: string }
    if (db.categories.some((c) => c.name === name)) throw new ApiError(409, '分类已存在')
    const item = { id: nextId.category++, name, description, articleCount: 0 }
    db.categories.push(item)
    return HIT(item)
  }
  const id = Number(seg[1])
  // PUT /categories/:id
  if (method === 'PUT' && seg.length === 2) {
    const c = db.categories.find((x) => x.id === id)
    if (!c) throw new ApiError(404, '分类不存在')
    const { name, description } = body as { name: string; description: string }
    // 分类改名时同步已关联文章
    db.articles.forEach((a) => {
      if (a.category === c.name) a.category = name
    })
    c.name = name
    c.description = description
    return HIT({ ...c, articleCount: countByCategory(c.name) })
  }
  // DELETE /categories/:id（关联文章标记为未分类）
  if (method === 'DELETE' && seg.length === 2) {
    const c = db.categories.find((x) => x.id === id)
    if (c) {
      db.articles.forEach((a) => {
        if (a.category === c.name) a.category = '未分类'
      })
    }
    db.categories = db.categories.filter((x) => x.id !== id)
    return HIT()
  }
  return MISS
}

function handleTags(method: string, seg: string[], body: any): MockResult {
  // GET /tags
  if (method === 'GET' && seg.length === 1) {
    return HIT(db.tags.map((t) => ({ ...t, articleCount: countByTag(t.name) })))
  }
  // POST /tags
  if (method === 'POST' && seg.length === 1) {
    const { name } = body as { name: string }
    if (db.tags.some((t) => t.name === name)) throw new ApiError(409, '标签已存在')
    const item = { id: nextId.tag++, name, articleCount: 0 }
    db.tags.push(item)
    return HIT(item)
  }
  // DELETE /tags/:id（自动解除文章关联）
  if (method === 'DELETE' && seg.length === 2) {
    const id = Number(seg[1])
    const t = db.tags.find((x) => x.id === id)
    if (t) {
      db.articles.forEach((a) => {
        a.tags = a.tags.filter((x) => x !== t.name)
      })
    }
    db.tags = db.tags.filter((x) => x.id !== id)
    return HIT()
  }
  return MISS
}

function handleAdmin(method: string, seg: string[], params: Params, body: any): MockResult {
  // GET /admin/dashboard
  if (method === 'GET' && seg[1] === 'dashboard') {
    const published = db.articles.filter((a) => a.status === 'published')
    const draft = db.articles.filter((a) => a.status === 'draft')
    const recent = [...db.articles]
      .sort((x, y) => y.publishedAt.localeCompare(x.publishedAt))
      .slice(0, 5)
      .map(toAdmin)
    return HIT({
      articleTotal: db.articles.length,
      publishedTotal: published.length,
      draftTotal: draft.length,
      categoryTotal: db.categories.length,
      tagTotal: db.tags.length,
      userTotal: db.adminUsers.length,
      friendTotal: db.friends.length,
      pendingFriendApplications: db.friendApplications.filter((x) => x.status === 'pending').length,
      totalViews: published.reduce((sum, a) => sum + a.views, 0),
      recentArticles: recent,
    })
  }
  // /admin/friends/applications/*
  if (seg[1] === 'friends' && seg[2] === 'applications') {
    const appId = Number(seg[3])
    // GET /admin/friends/applications
    if (method === 'GET' && seg.length === 3) {
      const status = params.status ? String(params.status) : 'pending'
      let list = [...db.friendApplications]
      if (status !== 'all') list = list.filter((x) => x.status === status)
      list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      return HIT(list)
    }
    // POST /admin/friends/applications/:id/review
    if (method === 'POST' && seg[4] === 'review') {
      const app = db.friendApplications.find((x) => x.id === appId)
      if (!app) throw new ApiError(404, '申请不存在')
      const { action } = body as { action: 'approve' | 'reject' }
      if (app.status !== 'pending') throw new ApiError(400, '该申请已处理')
      if (action === 'approve') {
        app.status = 'approved'
        db.friends.unshift({
          name: app.name,
          designation: app.url,
          quote: app.message,
          image: app.avatar,
        })
      } else {
        app.status = 'rejected'
      }
      return HIT()
    }
  }
  // /admin/articles/*
  if (seg[1] === 'articles') {
    // GET /admin/articles（草稿在前，其余置顶优先 + 时间倒序）
    if (method === 'GET' && seg.length === 2) {
      const page = Number(params.page ?? 1)
      const pageSize = Number(params.pageSize ?? 6)
      let list = [...db.articles]
      if (params.status && params.status !== 'all') list = list.filter((a) => a.status === params.status)
      if (params.category && params.category !== 'all') list = list.filter((a) => a.category === params.category)
      const kw = params.keyword ? String(params.keyword).trim() : ''
      if (kw) list = list.filter((a) => a.title.includes(kw))
      list.sort(
        (x, y) =>
          Number(y.status === 'draft') - Number(x.status === 'draft') ||
          Number(y.pinned) - Number(x.pinned) ||
          y.publishedAt.localeCompare(x.publishedAt),
      )
      return HIT(paginate(list.map(toAdmin), page, pageSize))
    }
    const id = Number(seg[2])
    // GET /admin/articles/:id（编辑器回填，含正文）
    if (method === 'GET' && seg.length === 3) {
      const a = findArticle(id)
      return HIT({ ...toAdmin(a), content: a.content })
    }
    // POST /admin/articles/save（新建或更新，草稿/发布一体）
    if (method === 'POST' && seg[2] === 'save') {
      const data = body as { id: number | null; title: string; content: string; category: string; tags: string[]; summary: string; cover: string | null; status: 'draft' | 'published' }
      if (data.id === null) {
        const a: MockArticle = {
          id: nextId.article++,
          title: data.title,
          summary: data.summary,
          cover: data.cover,
          category: data.category || '未分类',
          tags: data.tags,
          publishedAt: data.status === 'published' ? today() : '',
          views: 0,
          pinned: false,
          status: data.status,
          content: data.content,
          author: session.user?.name ?? 'Kane',
          authorAvatar: session.user?.avatar ?? db.accounts[0].avatar,
          liked: false,
          likeCount: 0,
          favorited: false,
          favoriteCount: 0,
        }
        db.articles.unshift(a)
        return HIT(toAdmin(a))
      }
      const a = findArticle(data.id)
      a.title = data.title
      a.content = data.content
      a.category = data.category || a.category
      a.tags = data.tags
      a.summary = data.summary
      a.cover = data.cover
      a.status = data.status
      if (data.status === 'published' && !a.publishedAt) a.publishedAt = today()
      return HIT(toAdmin(a))
    }
    // POST /admin/articles/:id/pin
    if (method === 'POST' && seg[3] === 'pin') {
      const a = findArticle(id)
      a.pinned = !a.pinned
      return HIT({ pinned: a.pinned })
    }
    // POST /admin/articles/:id/publish
    if (method === 'POST' && seg[3] === 'publish') {
      const a = findArticle(id)
      a.status = a.status === 'published' ? 'draft' : 'published'
      if (a.status === 'published' && !a.publishedAt) a.publishedAt = today()
      return HIT({ status: a.status })
    }
    // DELETE /admin/articles/:id
    if (method === 'DELETE' && seg.length === 3) {
      db.articles = db.articles.filter((a) => a.id !== id)
      db.favorites = db.favorites.filter((x) => x !== id)
      return HIT()
    }
    return MISS
  }
  // /admin/users/*
  if (seg[1] === 'users') {
    // GET /admin/users
    if (method === 'GET' && seg.length === 2) {
      const page = Number(params.page ?? 1)
      const pageSize = Number(params.pageSize ?? 10)
      return HIT(paginate(db.adminUsers, page, pageSize))
    }
    // POST /admin/users/:id/promote（v1 预留）
    if (method === 'POST' && seg[3] === 'promote') {
      const u = db.adminUsers.find((x) => x.id === Number(seg[2]))
      if (!u) throw new ApiError(404, '用户不存在')
      return HIT(u)
    }
  }
  return MISS
}

// ==================== 总分发入口 ====================

/**
 * mock 分发：url 为去掉 /api 前缀的路径（不含查询串），params/body 与 http 层一致。
 * 命中路由返回 { handled: true, data }；未命中返回 { handled: false } 走真实 fetch。
 */
export async function mockDispatch(method: string, url: string, params: Params = {}, body?: unknown): Promise<MockResult> {
  if (!MOCK_ENABLED) return MISS

  const seg = url.split('/').filter(Boolean)
  if (!seg.length) return MISS

  // 模拟网络延迟，让加载态可感知
  await sleep(180 + Math.random() * 240)

  switch (seg[0]) {
    case 'auth':
      return handleAuth(method, seg, body)
    case 'articles':
      return handleArticles(method, seg, params, body)
    case 'user':
      return handleUser(method, seg, body)
    case 'friends':
      return handleFriends(method, seg, body)
    case 'categories':
      return handleCategories(method, seg, body)
    case 'tags':
      return handleTags(method, seg, body)
    case 'admin':
      return handleAdmin(method, seg, params, body)
    default:
      return MISS
  }
}
