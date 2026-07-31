<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  /** 当前页码（1-based） */
  page: number
  /** 总条数 */
  total: number
  /** 每页条数 */
  pageSize?: number
  /** 加载中时禁用翻页 */
  loading?: boolean
}>(), {
  pageSize: 10,
  loading: false,
})

const emit = defineEmits<{
  'update:page': [value: number]
}>()

const totalPages = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))
const visible = computed(() => props.total > props.pageSize)

/** 页码列表：总页数较少时全展示，较多时带省略号 */
const pageItems = computed(() => {
  const total = totalPages.value
  const current = props.page
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)

  const items: (number | 'ellipsis')[] = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)

  if (start > 2) items.push('ellipsis')
  for (let p = start; p <= end; p++) items.push(p)
  if (end < total - 1) items.push('ellipsis')
  items.push(total)
  return items
})

function goPage(p: number) {
  if (props.loading) return
  if (p < 1 || p > totalPages.value || p === props.page) return
  emit('update:page', p)
}
</script>

<template>
  <nav v-if="visible" class="pagination" aria-label="文章分页">
    <button class="page-btn" :disabled="page <= 1 || loading" @click="goPage(page - 1)">上一页</button>
    <template v-for="(item, idx) in pageItems" :key="`${item}-${idx}`">
      <span v-if="item === 'ellipsis'" class="page-ellipsis">…</span>
      <button
        v-else
        class="page-btn"
        :class="{ active: item === page }"
        :disabled="loading"
        @click="goPage(item)"
      >
        {{ item }}
      </button>
    </template>
    <button class="page-btn" :disabled="page >= totalPages || loading" @click="goPage(page + 1)">下一页</button>
    <span class="page-info">{{ page }} / {{ totalPages }}</span>
  </nav>
</template>

<style scoped>
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 32px;
}
.page-btn {
  padding: 6px 14px;
  border-radius: 6px;
  border: 1px solid rgba(255 255 255 / 0.15);
  background: transparent;
  color: rgb(156 163 175);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}
.page-btn:hover:not(:disabled) {
  border-color: rgb(239 68 68 / 0.5);
  color: rgb(255 255 255 / 0.9);
}
.page-btn.active {
  background: rgb(239 68 68);
  color: white;
  border-color: rgb(239 68 68);
}
.page-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.page-ellipsis {
  padding: 0 4px;
  color: rgb(107 114 128);
  font-size: 14px;
  user-select: none;
}
.page-info {
  margin-left: 8px;
  font-size: 13px;
  color: rgb(107 114 128);
}
</style>
