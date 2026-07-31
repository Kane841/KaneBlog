import { getAuthToken } from '@/composables/useAuth'
import { toast } from '@/components/ui/toast'
import { mockDispatch } from './mock'

/** 后端统一响应结构（与 Spring Boot 侧约定） */
export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
}

export class ApiError extends Error {
  code: number
  constructor(code: number, message: string) {
    super(message)
    this.code = code
  }
}

const BASE_URL = '/api'

interface RequestOptions {
  params?: Record<string, string | number | boolean | undefined>
  body?: unknown
  /** 请求失败时是否弹全局错误提示，默认 true */
  silent?: boolean
}

async function request<T>(method: string, url: string, options: RequestOptions = {}): Promise<T> {
  const { params, body, silent } = options

  // 拼接查询参数
  let fullUrl = BASE_URL + url
  if (params) {
    const qs = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined) qs.append(k, String(v))
    })
    const s = qs.toString()
    if (s) fullUrl += `?${s}`
  }

  // 请求头：JSON + JWT
  const headers: Record<string, string> = {}
  const isFormData = body instanceof FormData
  if (body !== undefined && !isFormData) headers['Content-Type'] = 'application/json'
  const token = getAuthToken()
  if (token) headers['Authorization'] = `Bearer ${token}`

  try {
    // 集中 Mock 层：命中路由时直接返回内存数据（后端就绪后在 mock/index.ts 关闭总开关）
    const mocked = await mockDispatch(method, url, params, body)
    if (mocked.handled) return mocked.data as T

    const res = await fetch(fullUrl, {
      method,
      headers,
      body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    })

    if (!res.ok) throw new ApiError(res.status, `请求失败（${res.status}）`)

    const json = (await res.json()) as ApiResponse<T>
    if (json.code !== 0) throw new ApiError(json.code, json.message || '操作失败')
    return json.data
  } catch (err) {
    const apiErr = err instanceof ApiError ? err : new ApiError(-1, '网络异常，请稍后重试')
    if (!silent) toast.error(apiErr.message)
    throw apiErr
  }
}

export const http = {
  get: <T>(url: string, options?: RequestOptions) => request<T>('GET', url, options),
  post: <T>(url: string, body?: unknown, options?: RequestOptions) => request<T>('POST', url, { ...options, body }),
  put: <T>(url: string, body?: unknown, options?: RequestOptions) => request<T>('PUT', url, { ...options, body }),
  del: <T>(url: string, options?: RequestOptions) => request<T>('DELETE', url, options),
}
