import { ref, computed } from 'vue'

/** 登录用户信息 */
export interface AuthUser {
  id: number
  name: string
  email: string
  avatar: string
  /** 角色：ADMIN=博主（可进管理后台），USER=访客 */
  role?: 'ADMIN' | 'USER'
}

const STORAGE_KEY = 'blog:auth'

/** 模块级单例状态：全站共享同一份登录态 */
const token = ref<string | null>(null)
const user = ref<AuthUser | null>(null)

// 初始化：从 localStorage 恢复登录态
try {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw) {
    const saved = JSON.parse(raw) as { token: string; user: AuthUser }
    token.value = saved.token
    user.value = saved.user
  }
} catch {
  localStorage.removeItem(STORAGE_KEY)
}

function persist() {
  if (token.value && user.value) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: token.value, user: user.value }))
  } else {
    localStorage.removeItem(STORAGE_KEY)
  }
}

/** 全局登录态：登录/登出/用户信息更新 */
export function useAuth() {
  const isLoggedIn = computed(() => !!token.value)

  /** 登录成功后写入用户信息与 token */
  function login(newUser: AuthUser, newToken: string) {
    user.value = newUser
    token.value = newToken
    persist()
  }

  /** 清除登录态 */
  function logout() {
    user.value = null
    token.value = null
    persist()
  }

  /** 局部更新用户信息（如改名、换头像后同步） */
  function updateUser(patch: Partial<AuthUser>) {
    if (!user.value) return
    user.value = { ...user.value, ...patch }
    persist()
  }

  return { user, token, isLoggedIn, login, logout, updateUser }
}

/** 供非组件环境（如 API 层拦截器）读取 token */
export function getAuthToken(): string | null {
  return token.value
}
