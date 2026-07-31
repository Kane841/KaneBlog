<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { toast } from '@/components/ui/toast'
import AdminDialog from '@/components/admin/AdminDialog.vue'
import { adminApi, type CategoryItem } from '@/api'

const categories = ref<CategoryItem[]>([])
const loading = ref(false)
const loadError = ref('')

async function fetchCategories() {
  loading.value = true
  loadError.value = ''
  try {
    categories.value = await adminApi.categories()
  } catch {
    loadError.value = '分类列表加载失败'
  } finally {
    loading.value = false
  }
}

onMounted(fetchCategories)

const showForm = ref(false)
const editing = ref<CategoryItem | null>(null)
const formName = ref('')
const formDesc = ref('')

const formTitle = computed(() => (editing.value ? '编辑分类' : '新建分类'))

function openCreate() {
  editing.value = null
  formName.value = ''
  formDesc.value = ''
  showForm.value = true
}

function openEdit(c: CategoryItem) {
  editing.value = c
  formName.value = c.name
  formDesc.value = c.description
  showForm.value = true
}

async function submitForm() {
  const name = formName.value.trim()
  if (!name) {
    toast.error('请输入分类名称')
    return
  }
  try {
    if (editing.value) {
      await adminApi.updateCategory(editing.value.id, name, formDesc.value.trim())
      toast.success('分类已更新')
    } else {
      await adminApi.createCategory(name, formDesc.value.trim())
      toast.success('分类已创建')
    }
    showForm.value = false
    fetchCategories()
  } catch {
    // http 层已 toast
  }
}

const deleteTarget = ref<CategoryItem | null>(null)
const showDelete = computed({
  get: () => deleteTarget.value !== null,
  set: (v) => {
    if (!v) deleteTarget.value = null
  },
})

async function confirmDelete() {
  if (!deleteTarget.value) return
  try {
    await adminApi.removeCategory(deleteTarget.value.id)
    toast.success('分类已删除')
    deleteTarget.value = null
    fetchCategories()
  } catch {
    // http 层已 toast
  }
}
</script>

<template>
  <div>
    <h2 class="adm-page-title">分类管理</h2>

    <div class="toolbar">
      <button class="adm-btn adm-btn-primary" @click="openCreate">+ 新建分类</button>
    </div>

    <div class="adm-panel">
      <p v-if="loading" class="adm-loading">加载中...</p>
      <p v-else-if="loadError" class="adm-error">
        {{ loadError }}
        <button class="adm-btn adm-btn-sm" @click="fetchCategories">重试</button>
      </p>
      <table v-else-if="categories.length" class="adm-table">
        <thead>
          <tr>
            <th>分类名称</th>
            <th>描述</th>
            <th style="width: 100px">文章数</th>
            <th style="width: 150px">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in categories" :key="c.id">
            <td class="name-cell">{{ c.name }}</td>
            <td class="desc-cell">{{ c.description || '—' }}</td>
            <td>{{ c.articleCount }}</td>
            <td>
              <div class="row-actions">
                <button class="adm-btn adm-btn-sm" @click="openEdit(c)">编辑</button>
                <button class="adm-btn adm-btn-sm adm-btn-danger" @click="deleteTarget = c">删除</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-else class="adm-empty">暂无分类，点击右上角新建</div>
    </div>

    <AdminDialog v-model="showForm" :title="formTitle">
      <div class="adm-form-row">
        <label class="adm-form-label">分类名称</label>
        <input v-model="formName" class="adm-input" placeholder="如：前端" maxlength="20" @keyup.enter="submitForm" />
      </div>
      <div class="adm-form-row">
        <label class="adm-form-label">描述（可选）</label>
        <textarea v-model="formDesc" class="adm-textarea" placeholder="简单描述该分类收录的内容" maxlength="100" />
      </div>
      <template #footer>
        <button class="adm-btn" @click="showForm = false">取消</button>
        <button class="adm-btn adm-btn-primary" @click="submitForm">{{ editing ? '保存' : '创建' }}</button>
      </template>
    </AdminDialog>

    <AdminDialog v-model="showDelete" title="删除分类">
      <p class="delete-tip">
        确定删除分类「{{ deleteTarget?.name }}」吗？<br />
        删除后该分类下 {{ deleteTarget?.articleCount }} 篇文章将被标记为未分类。
      </p>
      <template #footer>
        <button class="adm-btn" @click="showDelete = false">取消</button>
        <button class="adm-btn adm-btn-danger" @click="confirmDelete">确认删除</button>
      </template>
    </AdminDialog>
  </div>
</template>

<style scoped>
.toolbar { display: flex; justify-content: flex-end; margin-bottom: 16px; }
.name-cell { font-weight: 600; color: #fff; }
.desc-cell { color: rgb(255 255 255 / 0.5); }
.row-actions { display: flex; gap: 6px; }
.delete-tip { margin: 0; font-size: 14px; color: rgb(255 255 255 / 0.7); line-height: 1.7; }
.adm-loading, .adm-error { padding: 48px 0; text-align: center; color: rgb(255 255 255 / 0.35); font-size: 14px; }
.adm-error { color: rgb(255 120 120); }
</style>
