<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { RainbowButton } from '@/components/ui/rainbow-button'
import { RippleButton } from '@/components/ui/ripple-button'
import { HaloSearch } from '@/components/ui/halo-search'
import { adminApi, articleApi, type TagItem } from '@/api'

const selectedCategories = defineModel<string[]>('categories', { default: () => [] })
const selectedTags = defineModel<string[]>('tags', { default: () => [] })
const keyword = defineModel<string>('keyword', { default: '' })
const year = defineModel<number | undefined>('year', { default: undefined })
const month = defineModel<number | undefined>('month', { default: undefined })

const emit = defineEmits<{ search: [] }>()

const filterCategories = ref<string[]>([])
const filterTags = ref<TagItem[]>([])

const yearOptions = [2026, 2025, 2024]
const monthOptions = Array.from({ length: 12 }, (_, i) => i + 1)

onMounted(async () => {
  try {
    const [cats, tags] = await Promise.all([adminApi.categories(), articleApi.tags()])
    filterCategories.value = cats.map((c) => c.name)
    filterTags.value = tags.filter((t) => t.articleCount > 0)
  } catch {
    filterCategories.value = ['后端', '前端', '随笔']
    filterTags.value = []
  }
})

function toggleCategory(name: string) {
  if (name === '全部') {
    selectedCategories.value = []
    return
  }
  const idx = selectedCategories.value.indexOf(name)
  if (idx >= 0) selectedCategories.value.splice(idx, 1)
  else selectedCategories.value.push(name)
}

function isCategorySelected(name: string) {
  if (name === '全部') return selectedCategories.value.length === 0
  return selectedCategories.value.includes(name)
}

function toggleTag(name: string) {
  const idx = selectedTags.value.indexOf(name)
  if (idx >= 0) selectedTags.value.splice(idx, 1)
  else selectedTags.value.push(name)
}

function onYearChange(e: Event) {
  const val = (e.target as HTMLSelectElement).value
  year.value = val ? Number(val) : undefined
  if (!year.value) month.value = undefined
}

function onMonthChange(e: Event) {
  const val = (e.target as HTMLSelectElement).value
  month.value = val ? Number(val) : undefined
}

function clearArchive() {
  year.value = undefined
  month.value = undefined
}

function onSearch() {
  emit('search')
}
</script>

<template>
  <div class="home-query-panel">
    <div class="query-row query-row-main">
      <div class="query-filters-track">
        <RippleButton
          class="filter-btn filter-btn-ripple"
          :class="{ 'filter-btn-selected': isCategorySelected('全部') }"
          ripple-color="#22d3ee"
          @click="toggleCategory('全部')"
        >
          全部
        </RippleButton>
        <RainbowButton
          v-for="cat in filterCategories"
          :key="cat"
          class="filter-btn"
          :selected="isCategorySelected(cat)"
          :speed="3"
          @click="toggleCategory(cat)"
        >
          {{ cat }}
        </RainbowButton>
      </div>
      <HaloSearch
        v-model="keyword"
        compact
        placeholder="搜索标题或摘要..."
        class="home-search"
        @search="onSearch"
      />
    </div>

    <div v-if="filterTags.length" class="query-row">
      <span class="query-label">标签</span>
      <div class="query-filters-track query-filters-track-secondary">
        <button
          v-for="tag in filterTags"
          :key="tag.id"
          type="button"
          class="tag-chip"
          :class="{ 'tag-chip-selected': selectedTags.includes(tag.name) }"
          @click="toggleTag(tag.name)"
        >
          {{ tag.name }}
          <span class="tag-count">{{ tag.articleCount }}</span>
        </button>
      </div>
    </div>

    <div class="query-row">
      <span class="query-label">归档</span>
      <div class="archive-controls">
        <select class="archive-select" :value="year ?? ''" @change="onYearChange">
          <option value="">全部年份</option>
          <option v-for="y in yearOptions" :key="y" :value="y">{{ y }} 年</option>
        </select>
        <select
          class="archive-select"
          :value="month ?? ''"
          :disabled="!year"
          @change="onMonthChange"
        >
          <option value="">全部月份</option>
          <option v-for="m in monthOptions" :key="m" :value="m">{{ m }} 月</option>
        </select>
        <button v-if="year || month" type="button" class="archive-clear" @click="clearArchive">
          清除
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home-query-panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-bottom: 28px;
}

.query-row {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.query-row-main {
  flex-wrap: wrap;
  justify-content: space-between;
}

.query-label {
  flex-shrink: 0;
  font-size: 12px;
  color: rgb(156 163 175);
  letter-spacing: 0.5px;
  min-width: 32px;
}

.query-filters-track {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
  overflow-x: auto;
  overflow-y: hidden;
  padding-bottom: 14px;
  margin-bottom: -14px;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.query-filters-track::-webkit-scrollbar {
  display: none;
}

.query-filters-track-secondary {
  padding-bottom: 0;
  margin-bottom: 0;
  flex-wrap: wrap;
  overflow: visible;
}

.home-search {
  flex-shrink: 0;
}

:deep(.filter-btn) {
  flex-shrink: 0;
  padding: 5px 16px !important;
  font-size: 13px !important;
  height: auto !important;
  min-height: 32px !important;
  border-radius: 999px !important;
  white-space: nowrap !important;
}

:deep(.filter-btn.rainbow-button::before) {
  display: none;
}

:deep(.filter-btn-ripple) {
  background: rgb(2 6 23) !important;
  color: rgb(255 255 255 / 0.9) !important;
  border-color: rgba(255 255 255 / 0.14) !important;
}

:deep(.filter-btn-selected) {
  background: rgb(255 60 60) !important;
  border-color: rgb(255 60 60) !important;
  color: #000 !important;
  font-weight: 600;
  box-shadow: 0 0 14px rgba(255 60 60 / 0.35);
}

.tag-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 999px;
  border: 1px solid rgba(255 255 255 / 0.12);
  background: rgba(255 255 255 / 0.04);
  color: rgb(255 255 255 / 0.75);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.tag-chip:hover {
  border-color: rgba(255 60 60 / 0.4);
  color: rgb(255 255 255 / 0.9);
}

.tag-chip-selected {
  background: rgba(255 60 60 / 0.15);
  border-color: rgba(255 60 60 / 0.5);
  color: rgb(255 120 120);
}

.tag-count {
  font-size: 11px;
  color: rgb(255 255 255 / 0.35);
}

.tag-chip-selected .tag-count {
  color: rgb(255 60 60 / 0.7);
}

.archive-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.archive-select {
  padding: 5px 12px;
  border-radius: 8px;
  border: 1px solid rgba(255 255 255 / 0.12);
  background: rgba(255 255 255 / 0.04);
  color: rgb(255 255 255 / 0.8);
  font-size: 13px;
  outline: none;
  cursor: pointer;
}

.archive-select:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.archive-select option {
  background: #111;
}

.archive-clear {
  padding: 5px 12px;
  border-radius: 8px;
  border: 1px solid rgba(255 255 255 / 0.12);
  background: none;
  color: rgb(156 163 175);
  font-size: 12px;
  cursor: pointer;
}

.archive-clear:hover {
  border-color: rgba(255 60 60 / 0.4);
  color: rgb(255 120 120);
}

@media (max-width: 768px) {
  .query-row-main {
    flex-direction: column;
    align-items: stretch;
  }

  .home-search {
    align-self: center;
  }
}
</style>
