import { ref } from 'vue'

export type ToastType = 'success' | 'error' | 'info'

export interface ToastItem {
  id: number
  type: ToastType
  message: string
}

/** 模块级单例：全站共享同一份消息队列 */
const toasts = ref<ToastItem[]>([])
let seed = 0

function push(type: ToastType, message: string, duration = 2600) {
  const id = ++seed
  toasts.value.push({ id, type, message })
  window.setTimeout(() => dismiss(id), duration)
}

function dismiss(id: number) {
  const idx = toasts.value.findIndex((t) => t.id === id)
  if (idx >= 0) toasts.value.splice(idx, 1)
}

/** 全局消息提示：toast.success('保存成功') */
export const toast = {
  success: (msg: string, duration?: number) => push('success', msg, duration),
  error: (msg: string, duration?: number) => push('error', msg, duration),
  info: (msg: string, duration?: number) => push('info', msg, duration),
}

export function useToastState() {
  return { toasts, dismiss }
}
