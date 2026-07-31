import { http } from './http'
import type { AuthUser } from '@/composables/useAuth'

// ==================== 认证 ====================

export interface LoginResult {
  token: string
  user: AuthUser
}

export const authApi = {
  /** 登录 */
  login: (account: string, password: string) => http.post<LoginResult>('/auth/login', { account, password }),
  /** 注册 */
  register: (name: string, email: string, password: string) => http.post<LoginResult>('/auth/register', { name, email, password }),
  /** 登出 */
  logout: (options?: { silent?: boolean }) => http.post<void>('/auth/logout', undefined, options),
}

// ==================== 文章 ====================

export interface ArticleSummary {
  id: number
  title: string
  summary: string
  cover: string | null
  category: string
  tags: string[]
  publishedAt: string
  views: number
  pinned: boolean
}

export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

/** 前台文章列表筛选参数 */
export interface ArticleListParams {
  categories?: string[]
  tags?: string[]
  keyword?: string
  year?: number
  month?: number
}

/** 楼中楼回复 */
export interface CommentReply {
  id: number
  author: string
  avatar: string
  time: string
  content: string
  replyTo?: string
}

/** 评论楼层 */
export interface CommentFloor {
  id: number
  author: string
  avatar: string
  time: string
  content: string
  replies: CommentReply[]
}

export const articleApi = {
  /** 文章列表（分页 + 多维度筛选） */
  list: (page: number, pageSize: number, params?: ArticleListParams) =>
    http.get<PageResult<ArticleSummary>>('/articles', {
      params: {
        page,
        pageSize,
        categories: params?.categories?.join(','),
        tags: params?.tags?.join(','),
        keyword: params?.keyword,
        year: params?.year,
        month: params?.month,
      },
    }),
  /** 标签列表（首页标签筛选） */
  tags: () => http.get<TagItem[]>('/tags'),
  /** 文章详情 */
  detail: (id: number) => http.get<ArticleSummary & { content: string; author: string; avatar: string }>(`/articles/${id}`),
  /** 点赞 / 取消点赞 */
  toggleLike: (id: number) => http.post<{ liked: boolean; count: number }>(`/articles/${id}/like`),
  /** 收藏 / 取消收藏 */
  toggleFavorite: (id: number) => http.post<{ favorited: boolean; count: number }>(`/articles/${id}/favorite`),
  /** 评论列表（含点赞收藏当前状态） */
  comments: (id: number) => http.get<CommentFloor[]>(`/articles/${id}/comments`),
  /** 发表评论（floorId 传入时为楼中楼回复），返回最新评论列表 */
  comment: (id: number, content: string, floorId?: number, replyTo?: string) =>
    http.post<CommentFloor[]>(`/articles/${id}/comments`, { content, floorId, replyTo }),
  /** 文章互动状态（点赞/收藏数与当前用户状态） */
  interaction: (id: number) =>
    http.get<{ liked: boolean; likeCount: number; favorited: boolean; favoriteCount: number }>(`/articles/${id}/interaction`),
}

// ==================== 用户（个人页） ====================

/** 评论回复通知 */
export interface ReplyNotice {
  id: number
  from: string
  avatar: string
  content: string
  time: string
  articleId: number
  articleTitle: string
}

export const userApi = {
  /** 上传头像 */
  uploadAvatar: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return http.post<{ avatar: string }>('/user/avatar', form)
  },
  /** 修改用户名 */
  updateName: (name: string) => http.put<void>('/user/name', { name }),
  /** 修改密码 */
  updatePassword: (oldPwd: string, newPwd: string) => http.put<void>('/user/password', { oldPwd, newPwd }),
  /** 收藏列表 */
  favorites: () => http.get<ArticleSummary[]>('/user/favorites'),
  /** 取消收藏 */
  removeFavorite: (articleId: number) => http.del<void>(`/user/favorites/${articleId}`),
  /** 评论回复通知 */
  replies: () => http.get<ReplyNotice[]>('/user/replies'),
}

// ==================== 友链 ====================

/** 友链展示项（字段语义对齐 AnimatedTestimonials：image=头像、name=昵称、designation=链接、quote=留言） */
export interface FriendItem {
  name: string
  designation: string
  quote: string
  image: string
}

export const friendApi = {
  /** 友链列表 */
  list: () => http.get<FriendItem[]>('/friends'),
  /** 提交友链申请 */
  apply: (data: { name: string; url: string; avatar: string; message: string }) => http.post<void>('/friends/apply', data),
}

// ==================== 上传 ====================

export const uploadApi = {
  /**
   * 上传图片，返回可访问的图片 URL。
   * TODO 后端就绪后替换为 http.post('/uploads/image', form)，目前用本地 objectURL mock（刷新失效）
   */
  image: (file: File): Promise<{ url: string; filename: string }> =>
    new Promise((resolve) => {
      setTimeout(() => resolve({ url: URL.createObjectURL(file), filename: file.name }), 300)
    }),
}

// ==================== 管理后台 ====================

export interface AdminArticle extends ArticleSummary {
  /** 文章状态：草稿 / 已发布 */
  status: 'draft' | 'published'
}

export interface CategoryItem {
  id: number
  name: string
  description: string
  articleCount: number
}

export interface TagItem {
  id: number
  name: string
  articleCount: number
}

export interface AdminUser {
  id: number
  username: string
  email: string
  role: string
  createdAt: string
  lastActiveAt: string
  commentCount: number
  bookmarkCount: number
}

/** 友链申请（后台审核） */
export interface FriendApplication {
  id: number
  name: string
  url: string
  avatar: string
  message: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt: string
}

/** 管理后台仪表盘统计 */
export interface DashboardStats {
  articleTotal: number
  publishedTotal: number
  draftTotal: number
  categoryTotal: number
  tagTotal: number
  userTotal: number
  friendTotal: number
  pendingFriendApplications: number
  totalViews: number
  recentArticles: AdminArticle[]
}

export const adminApi = {
  /** 后台文章列表（含草稿） */
  articles: (page: number, pageSize: number, params?: { status?: string; category?: string; keyword?: string }) =>
    http.get<PageResult<AdminArticle>>('/admin/articles', { params: { page, pageSize, ...params } }),
  /** 编辑器加载文章（含草稿与正文） */
  articleDetail: (id: number) => http.get<AdminArticle & { content: string }>(`/admin/articles/${id}`),
  /** 保存文章（id 为空时新建）：草稿或直接发布 */
  saveArticle: (data: { id: number | null; title: string; content: string; category: string; tags: string[]; summary: string; cover: string | null; status: 'draft' | 'published' }) =>
    http.post<AdminArticle>('/admin/articles/save', data),
  /** 置顶 / 取消置顶 */
  togglePin: (id: number) => http.post<{ pinned: boolean }>(`/admin/articles/${id}/pin`),
  /** 发布 / 下架 */
  togglePublish: (id: number) => http.post<{ status: string }>(`/admin/articles/${id}/publish`),
  /** 删除文章 */
  removeArticle: (id: number) => http.del<void>(`/admin/articles/${id}`),

  /** 分类列表（含文章数） */
  categories: () => http.get<CategoryItem[]>('/categories'),
  /** 新建分类 */
  createCategory: (name: string, description: string) => http.post<CategoryItem>('/categories', { name, description }),
  /** 编辑分类 */
  updateCategory: (id: number, name: string, description: string) => http.put<CategoryItem>(`/categories/${id}`, { name, description }),
  /** 删除分类（关联文章标记为未分类） */
  removeCategory: (id: number) => http.del<void>(`/categories/${id}`),

  /** 标签列表（含文章数） */
  tags: () => http.get<TagItem[]>('/tags'),
  /** 新建标签 */
  createTag: (name: string) => http.post<TagItem>('/tags', { name }),
  /** 删除标签（自动解除文章关联） */
  removeTag: (id: number) => http.del<void>(`/tags/${id}`),

  /** 访客列表 */
  users: (page: number, pageSize: number) => http.get<PageResult<AdminUser>>('/admin/users', { params: { page, pageSize } }),
  /** 晋升博主（预留） */
  promoteUser: (id: number) => http.post<AdminUser>(`/admin/users/${id}/promote`),

  /** 仪表盘统计 */
  dashboard: () => http.get<DashboardStats>('/admin/dashboard'),

  /** 友链申请列表 */
  friendApplications: (status: 'pending' | 'all' = 'pending') =>
    http.get<FriendApplication[]>('/admin/friends/applications', { params: { status } }),

  /** 审核友链申请 */
  reviewFriendApplication: (id: number, action: 'approve' | 'reject') =>
    http.post<void>(`/admin/friends/applications/${id}/review`, { action }),

  /** 更新个人资料 */
  updateProfile: (data: { name: string; email: string; bio: string }) => http.put<void>('/auth/me', data),
}

export { http, ApiError } from './http'
