<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Marked } from 'marked'
import { markedHighlight } from 'marked-highlight'
import hljs from 'highlight.js/lib/common'
import Vditor from 'vditor'
import 'vditor/dist/index.css'
import { toast } from '@/components/ui/toast'
import { uploadApi, adminApi } from '@/api'

const route = useRoute()
const router = useRouter()

/** 路由带 id 为编辑已有文章，否则为新建 */
const articleId = computed(() => (route.params.id ? Number(route.params.id) : null))

// ===== 文章数据 =====
const title = ref('')
const content = ref('')
const category = ref('')
const tags = ref<string[]>([])
const summary = ref('')
const coverUrl = ref<string | null>(null)
const categoryOptions = ref<string[]>([])
const saving = ref(false)
const pageLoading = ref(true)

// ===== Vditor 即时渲染编辑器（类 Typora） =====
const vditorEl = ref<HTMLDivElement | null>(null)
let vditor: Vditor | null = null

function initVditor() {
  if (!vditorEl.value || vditor) return
  vditor = new Vditor(vditorEl.value, {
    mode: 'ir', // 即时渲染：输入 Markdown 语法后就地渲染，类 Typora 体验
    theme: 'dark',
    height: '100%',
    placeholder: '使用 Markdown 撰写正文，支持即时渲染...',
    cache: { enable: false },
    toolbarConfig: { pin: true },
    toolbar: [
      'headings', 'bold', 'italic', 'strike', 'link', '|',
      'list', 'ordered-list', 'check', 'quote', '|',
      'code', 'inline-code', 'table', 'upload', 'line', '|',
      'undo', 'redo',
    ],
    // 图片上传：工具栏按钮/粘贴/拖拽统一走 uploadApi（目前 mock，后端就绪后此处无需改动）
    upload: {
      accept: 'image/png, image/jpeg, image/gif, image/webp',
      async handler(files: File[]) {
        for (const file of files) {
          if (!file.type.startsWith('image/')) {
            toast.error(`仅支持图片文件：${file.name}`)
            continue
          }
          const { url, filename } = await uploadApi.image(file)
          vditor?.insertValue(`![${filename}](${url})\n`)
        }
        toast.success('图片已插入正文')
        return null
      },
    },
    preview: {
      theme: { current: 'dark' },
      hljs: { style: 'native', lineNumber: false },
    },
    input(value) {
      content.value = value
    },
    after() {
      vditor?.setValue(content.value)
      // 编辑区滚动条挂全局红黑滚动条样式
      vditorEl.value?.querySelector('.vditor-ir .vditor-reset')?.classList.add('neon-scroll-area')
    },
  })
}

onMounted(async () => {
  try {
    const cats = await adminApi.categories()
    categoryOptions.value = cats.map((c) => c.name)
    if (articleId.value !== null) {
      const a = await adminApi.articleDetail(articleId.value)
      title.value = a.title
      category.value = a.category
      tags.value = [...a.tags]
      content.value = a.content
      summary.value = a.summary
      coverUrl.value = a.cover
    }
  } catch {
    toast.error('编辑器数据加载失败')
  } finally {
    pageLoading.value = false
    await nextTick()
    initVditor()
  }
})

onBeforeUnmount(() => {
  vditor?.destroy()
  vditor = null
})

// ===== 编辑 / 预览切换 =====
const mode = ref<'edit' | 'preview'>('edit')

const marked = new Marked(
  markedHighlight({
    langPrefix: 'hljs language-',
    highlight(code, lang) {
      const language = hljs.getLanguage(lang) ? lang : 'plaintext'
      return hljs.highlight(code, { language }).value
    },
  }),
)

const previewHtml = computed(() => {
  if (!content.value.trim()) return '<p class="preview-empty">正文为空，先写点什么吧</p>'
  const html = marked.parse(content.value) as string
  // 代码块复用全局红黑滚动条
  const doc = new DOMParser().parseFromString(html, 'text/html')
  doc.body.querySelectorAll('pre').forEach((el) => el.classList.add('neon-scroll-area'))
  return doc.body.innerHTML
})

// ===== 标签输入 =====
const tagInput = ref('')

function addTag() {
  const t = tagInput.value.trim()
  if (!t) return
  if (tags.value.includes(t)) {
    toast.error('标签已添加')
    return
  }
  if (tags.value.length >= 5) {
    toast.error('最多添加 5 个标签')
    return
  }
  tags.value.push(t)
  tagInput.value = ''
}

function removeTag(t: string) {
  tags.value = tags.value.filter((x) => x !== t)
}

// ===== 题图上传 =====
const coverInput = ref<HTMLInputElement | null>(null)

function pickCover() {
  coverInput.value?.click()
}

async function onCoverChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  // 题图与正文图片统一走 uploadApi（目前 mock 返回本地 objectURL）
  const { url } = await uploadApi.image(file)
  coverUrl.value = url
}

function removeCover() {
  coverUrl.value = null
  if (coverInput.value) coverInput.value.value = ''
}

// ===== 底部操作 =====
async function saveArticle(status: 'draft' | 'published') {
  if (!title.value.trim()) {
    toast.error('请先填写文章标题')
    return
  }
  if (status === 'published') {
    if (!content.value.trim()) {
      toast.error('正文不能为空')
      return
    }
    if (!category.value) {
      toast.error('请选择文章分类')
      return
    }
  }
  if (saving.value) return
  saving.value = true
  try {
    const autoSummary = summary.value.trim() || content.value.replace(/[#>*`\-\[\]()!]/g, '').slice(0, 200)
    await adminApi.saveArticle({
      id: articleId.value,
      title: title.value.trim(),
      content: content.value,
      category: category.value,
      tags: tags.value,
      summary: autoSummary,
      cover: coverUrl.value,
      status,
    })
    toast.success(status === 'draft' ? '草稿已保存' : '文章已发布')
    if (status === 'published') router.push('/admin/articles')
  } catch {
    // http 层已 toast
  } finally {
    saving.value = false
  }
}

function saveDraft() {
  saveArticle('draft')
}

function publish() {
  saveArticle('published')
}

function goBack() {
  router.push('/admin/articles')
}
</script>

<template>
  <div class="editor-page">
    <p v-if="pageLoading" class="editor-loading">加载中...</p>
    <template v-else>
    <!-- 顶部：返回 + 标题输入 + 编辑/预览切换 -->
    <header class="editor-topbar">
      <button class="back-btn" @click="goBack">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="back-icon"><path d="m15 18-6-6 6-6" /></svg>
        返回
      </button>
      <input v-model="title" class="title-input" placeholder="请输入文章标题..." maxlength="60" />
      <div class="mode-tabs">
        <button :class="mode === 'edit' ? 'mode-tab active' : 'mode-tab'" @click="mode = 'edit'">编辑</button>
        <button :class="mode === 'preview' ? 'mode-tab active' : 'mode-tab'" @click="mode = 'preview'">预览</button>
      </div>
    </header>

    <!-- 预览模式提示条 -->
    <div v-if="mode === 'preview'" class="preview-banner">
      预览模式 · 点击「返回编辑」继续修改
      <button class="banner-btn" @click="mode = 'edit'">返回编辑</button>
    </div>

    <!-- 主体：左正文 + 右设置面板 -->
    <div class="editor-main">
      <div class="editor-left">
        <!-- 编辑：Vditor 即时渲染（类 Typora）；v-show 保活实例，避免切换预览时销毁重建 -->
        <div v-show="mode === 'edit'" ref="vditorEl" class="vditor-host" />
        <!-- 预览：复用文章页同款 marked + hljs 渲染，即读者最终看到的样子 -->
        <div v-show="mode === 'preview'" class="content-preview markdown-body neon-scroll-area" v-html="previewHtml" />
      </div>

      <aside class="editor-side neon-scroll-area">
        <h3 class="side-title">文章设置</h3>

        <div class="side-row">
          <label class="side-label">分类</label>
          <select v-model="category" class="side-select">
            <option value="" disabled>选择分类</option>
            <option v-for="c in categoryOptions" :key="c" :value="c">{{ c }}</option>
          </select>
        </div>

        <div class="side-row">
          <label class="side-label">标签（最多 5 个）</label>
          <div class="tag-box">
            <span v-for="t in tags" :key="t" class="tag-chip">
              {{ t }}
              <button class="tag-remove" aria-label="移除标签" @click="removeTag(t)">×</button>
            </span>
            <input
              v-model="tagInput"
              class="tag-input"
              placeholder="输入后回车添加"
              maxlength="20"
              @keyup.enter="addTag"
            />
          </div>
        </div>

        <div class="side-row">
          <label class="side-label">题图</label>
          <input ref="coverInput" type="file" accept="image/*" class="hidden-input" @change="onCoverChange" />
          <div v-if="coverUrl" class="cover-preview">
            <img :src="coverUrl" alt="题图预览" class="cover-img" />
            <div class="cover-actions">
              <button class="side-btn" @click="pickCover">替换</button>
              <button class="side-btn danger" @click="removeCover">移除</button>
            </div>
          </div>
          <button v-else class="cover-upload" @click="pickCover">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="upload-icon"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21" /></svg>
            上传题图
          </button>
        </div>

        <div class="side-divider" />

        <div class="side-row">
          <label class="side-label">文章摘要</label>
          <textarea v-model="summary" class="side-textarea neon-scroll-area" placeholder="留空则发布时自动截取正文前 200 字" maxlength="200" />
          <span class="side-hint">{{ summary.length }}/200</span>
        </div>
      </aside>
    </div>

    <!-- 底部操作栏 -->
    <footer class="editor-footbar">
      <span class="foot-status">{{ articleId !== null ? `编辑文章 #${articleId}` : '新建文章' }}</span>
      <div class="foot-actions">
        <button class="foot-btn" @click="saveDraft">保存草稿</button>
        <button class="foot-btn" @click="mode = mode === 'edit' ? 'preview' : 'edit'">
          {{ mode === 'edit' ? '预览' : '返回编辑' }}
        </button>
        <button class="foot-btn primary" @click="publish">发布</button>
      </div>
    </footer>
    </template>
  </div>
</template>

<style scoped>
/* 全局 #app 有 text-align: center 遗留，此处强制左对齐隔断继承 */
.editor-page { display: flex; flex-direction: column; height: 100vh; background: #000; color: rgb(255 255 255 / 0.85); text-align: left; }
.editor-loading { flex: 1; display: flex; align-items: center; justify-content: center; color: rgb(255 255 255 / 0.35); font-size: 14px; }

/* ===== 顶栏 ===== */
.editor-topbar {
  display: flex; align-items: center; gap: 14px; flex-shrink: 0;
  height: 56px; padding: 0 20px;
  background: #0b0b0b; border-bottom: 1px solid rgba(255 60 60 / 0.15);
}
.back-btn {
  display: flex; align-items: center; gap: 4px; padding: 6px 12px;
  border: 1px solid rgba(255 255 255 / 0.14); border-radius: 8px; background: none;
  color: rgb(255 255 255 / 0.65); font-size: 13px; cursor: pointer; transition: all 0.2s;
}
.back-btn:hover { color: rgb(255 60 60); border-color: rgba(255 60 60 / 0.5); }
.back-icon { width: 15px; height: 15px; }
.title-input {
  flex: 1; padding: 8px 12px; border: none; background: none; outline: none;
  color: #fff; font-size: 18px; font-weight: 600;
}
.title-input::placeholder { color: rgb(255 255 255 / 0.25); }
.mode-tabs { display: flex; gap: 2px; padding: 3px; border-radius: 8px; background: rgba(255 255 255 / 0.06); }
.mode-tab {
  padding: 5px 18px; border: none; border-radius: 6px; background: none;
  color: rgb(255 255 255 / 0.55); font-size: 13px; cursor: pointer; transition: all 0.2s;
}
.mode-tab.active { background: linear-gradient(135deg, rgb(255 60 60), rgb(255 10 84)); color: #fff; }

/* ===== 预览提示条 ===== */
.preview-banner {
  display: flex; align-items: center; justify-content: center; gap: 12px; flex-shrink: 0;
  padding: 6px 0; background: rgba(255 60 60 / 0.1); border-bottom: 1px solid rgba(255 60 60 / 0.2);
  color: rgb(255 120 120); font-size: 13px;
}
.banner-btn {
  padding: 2px 12px; border: 1px solid rgba(255 60 60 / 0.5); border-radius: 999px; background: none;
  color: rgb(255 60 60); font-size: 12px; cursor: pointer; transition: all 0.2s;
}
.banner-btn:hover { background: rgb(255 60 60); color: #000; }

/* ===== 主体双栏 ===== */
.editor-main { display: flex; flex: 1; min-height: 0; }
.editor-left { flex: 1; min-width: 0; display: flex; }
.vditor-host { flex: 1; min-width: 0; min-height: 0; }
.content-preview { flex: 1; padding: 20px 28px; overflow-y: auto; }

.editor-side {
  width: 300px; flex-shrink: 0; overflow-y: auto;
  padding: 18px 18px 24px; background: #0d0d0d; border-left: 1px solid rgba(255 255 255 / 0.06);
}
.side-title { margin: 0 0 16px; font-size: 15px; font-weight: 600; color: #fff; }
.side-row { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; position: relative; }
.side-label { font-size: 13px; color: rgb(255 255 255 / 0.55); }
.side-select, .side-textarea {
  padding: 8px 12px; border-radius: 8px; font-size: 13px;
  background: #111; color: rgb(255 255 255 / 0.85);
  border: 1px solid rgba(255 255 255 / 0.12); outline: none; transition: border-color 0.2s;
}
.side-select:focus, .side-textarea:focus { border-color: rgba(255 60 60 / 0.6); }
.side-select option { background: #111; }
.side-textarea { resize: vertical; min-height: 96px; font-family: inherit; }
.side-textarea::placeholder { color: rgb(255 255 255 / 0.3); }
.side-hint { align-self: flex-end; font-size: 11px; color: rgb(255 255 255 / 0.3); }
.side-divider { margin: 4px 0 16px; border-top: 1px solid rgba(255 255 255 / 0.08); }

/* 标签 */
.tag-box {
  display: flex; flex-wrap: wrap; gap: 6px; padding: 8px;
  border: 1px solid rgba(255 255 255 / 0.12); border-radius: 8px; background: #111;
}
.tag-box:focus-within { border-color: rgba(255 60 60 / 0.6); }
.tag-chip {
  display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px 2px 10px;
  border-radius: 999px; background: rgba(255 60 60 / 0.12); border: 1px solid rgba(255 60 60 / 0.35);
  color: rgb(255 120 120); font-size: 12px;
}
.tag-remove {
  border: none; background: none; padding: 0; color: rgb(255 120 120);
  font-size: 14px; line-height: 1; cursor: pointer;
}
.tag-remove:hover { color: #fff; }
.tag-input {
  flex: 1; min-width: 96px; border: none; outline: none; background: none;
  color: rgb(255 255 255 / 0.85); font-size: 12px; padding: 3px 4px;
}
.tag-input::placeholder { color: rgb(255 255 255 / 0.3); }

/* 题图 */
.hidden-input { display: none; }
.cover-upload {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
  height: 110px; border: 1px dashed rgba(255 255 255 / 0.2); border-radius: 10px; background: #111;
  color: rgb(255 255 255 / 0.45); font-size: 13px; cursor: pointer; transition: all 0.2s;
}
.cover-upload:hover { border-color: rgba(255 60 60 / 0.5); color: rgb(255 60 60); }
.upload-icon { width: 26px; height: 26px; }
.cover-preview { display: flex; flex-direction: column; gap: 8px; }
.cover-img { width: 100%; height: 130px; object-fit: cover; border-radius: 10px; border: 1px solid rgba(255 255 255 / 0.1); }
.cover-actions { display: flex; gap: 8px; }
.side-btn {
  flex: 1; padding: 5px 0; border-radius: 6px; font-size: 12px; cursor: pointer;
  background: rgba(255 255 255 / 0.05); color: rgb(255 255 255 / 0.7);
  border: 1px solid rgba(255 255 255 / 0.14); transition: all 0.2s;
}
.side-btn:hover { border-color: rgba(255 255 255 / 0.35); color: #fff; }
.side-btn.danger { color: rgb(255 90 90); border-color: rgba(255 60 60 / 0.4); }
.side-btn.danger:hover { background: rgb(255 60 60); color: #000; }

/* ===== 底部操作栏 ===== */
.editor-footbar {
  display: flex; align-items: center; justify-content: space-between; flex-shrink: 0;
  height: 52px; padding: 0 20px;
  background: #0b0b0b; border-top: 1px solid rgba(255 60 60 / 0.15);
}
.foot-status { font-size: 12px; color: rgb(255 255 255 / 0.35); }
.foot-actions { display: flex; gap: 10px; }
.foot-btn {
  padding: 7px 22px; border-radius: 8px; font-size: 13px; cursor: pointer;
  background: rgba(255 255 255 / 0.05); color: rgb(255 255 255 / 0.75);
  border: 1px solid rgba(255 255 255 / 0.14); transition: all 0.2s;
}
.foot-btn:hover { border-color: rgba(255 255 255 / 0.35); color: #fff; }
.foot-btn.primary { background: linear-gradient(135deg, rgb(255 60 60), rgb(255 10 84)); color: #fff; border: none; }
.foot-btn.primary:hover { box-shadow: 0 0 14px rgba(255 60 60 / 0.5); }

/* ===== 预览区 Markdown 基础排版（与文章页同风格精简版） ===== */
.markdown-body :deep(h2) { margin: 28px 0 14px; font-size: 22px; color: #fff; border-bottom: 1px solid rgba(255 60 60 / 0.25); padding-bottom: 8px; }
.markdown-body :deep(h3) { margin: 22px 0 10px; font-size: 18px; color: #fff; }
.markdown-body :deep(p) { margin: 0 0 14px; line-height: 1.9; color: rgb(255 255 255 / 0.78); }
.markdown-body :deep(a) { color: rgb(255 60 60); }
.markdown-body :deep(ul), .markdown-body :deep(ol) { margin: 0 0 14px; padding-left: 24px; line-height: 1.9; color: rgb(255 255 255 / 0.78); }
.markdown-body :deep(blockquote) { margin: 0 0 14px; padding: 10px 16px; border-left: 3px solid rgb(255 60 60); background: rgba(255 60 60 / 0.06); color: rgb(255 255 255 / 0.6); }
.markdown-body :deep(blockquote p) { margin: 0; }
.markdown-body :deep(code) { padding: 2px 6px; border-radius: 4px; background: rgba(255 60 60 / 0.1); color: rgb(255 120 120); font-size: 13px; }
.markdown-body :deep(pre) { margin: 0 0 16px; padding: 14px 16px; border-radius: 10px; background: #0d0d0d; border: 1px solid rgba(255 255 255 / 0.08); overflow-x: auto; }
.markdown-body :deep(pre code) { padding: 0; background: none; color: rgb(235 219 178); font-size: 13px; line-height: 1.7; }
.markdown-body :deep(img) { max-width: 100%; border-radius: 10px; }
.markdown-body :deep(.preview-empty) { color: rgb(255 255 255 / 0.3); text-align: center; padding: 48px 0; }

/* hljs 红黑配色（与文章页一致） */
.markdown-body :deep(.hljs-keyword), .markdown-body :deep(.hljs-selector-tag), .markdown-body :deep(.hljs-deletion) { color: rgb(255 90 90); }
.markdown-body :deep(.hljs-string), .markdown-body :deep(.hljs-regexp), .markdown-body :deep(.hljs-addition) { color: rgb(255 160 122); }
.markdown-body :deep(.hljs-title), .markdown-body :deep(.hljs-section) { color: rgb(255 200 120); }
.markdown-body :deep(.hljs-title.class_), .markdown-body :deep(.hljs-type), .markdown-body :deep(.hljs-built_in) { color: rgb(255 130 160); }
.markdown-body :deep(.hljs-number), .markdown-body :deep(.hljs-literal), .markdown-body :deep(.hljs-symbol) { color: rgb(240 128 128); }
.markdown-body :deep(.hljs-attr), .markdown-body :deep(.hljs-variable), .markdown-body :deep(.hljs-property) { color: rgb(235 219 178); }
.markdown-body :deep(.hljs-comment), .markdown-body :deep(.hljs-quote), .markdown-body :deep(.hljs-meta) { color: rgb(255 255 255 / 0.35); font-style: italic; }
</style>

<!-- Vditor 红黑主题覆盖：Vditor DOM 由库运行时生成，scoped 命不中，用 .vditor-host 限定作用范围 -->
<style>
/* 整体：去边框、黑底，用 CSS 变量接管暗色主题配色。
   注意：Vditor 把 .vditor/.vditor--dark 直接加在挂载元素（即 .vditor-host）上，必须用同元素选择器而非后代选择器 */
.vditor-host.vditor {
  border: none;
  border-radius: 0;
  height: 100%;
}
.vditor-host.vditor--dark {
  --border-color: rgba(255, 60, 60, 0.15);
  --toolbar-background-color: #0b0b0b;
  --toolbar-icon-color: rgba(255, 255, 255, 0.55);
  --toolbar-icon-hover-color: rgb(255, 60, 60);
  --textarea-background-color: #000;
  --textarea-text-color: rgba(255, 255, 255, 0.85);
  --panel-background-color: #111;
  --panel-shadow: 0 4px 18px rgba(255, 60, 60, 0.12);
  --second-color: rgba(255, 255, 255, 0.35);
  --blockquote-color: rgba(255, 255, 255, 0.6);
  --heading-border-color: rgba(255, 60, 60, 0.35);
  /* IR 模式源码标记配色（光标聚焦时显露的井号、星号、链接括号等） */
  --ir-heading-color: rgb(255, 90, 90);
  --ir-title-color: rgba(255, 255, 255, 0.35);
  --ir-bi-color: rgb(255, 200, 120);
  --ir-link-color: rgb(255, 60, 60);
  --ir-bracket-color: rgb(255, 130, 160);
  --ir-paren-color: rgb(255, 160, 122);
}

/* 工具栏：与顶栏同色调，分隔线用淡红 */
.vditor-host .vditor-toolbar {
  padding: 0 16px !important;
  border-bottom: 1px solid rgba(255, 60, 60, 0.15);
}

/* 编辑区排版：对齐文章页风格；强制左对齐（全局 #app 有 text-align: center 遗留） */
.vditor-host .vditor-reset {
  text-align: left;
  padding: 20px 28px !important;
  font-size: 14.5px;
  line-height: 1.9;
  color: rgba(255, 255, 255, 0.82);
  caret-color: rgb(255, 60, 60);
}
.vditor-host .vditor-reset h1,
.vditor-host .vditor-reset h2,
.vditor-host .vditor-reset h3,
.vditor-host .vditor-reset h4,
.vditor-host .vditor-reset h5,
.vditor-host .vditor-reset h6 { color: #fff; }
.vditor-host .vditor-reset h1,
.vditor-host .vditor-reset h2 { border-bottom: 1px solid rgba(255, 60, 60, 0.25); }
.vditor-host .vditor-reset a { color: rgb(255, 60, 60); }
.vditor-host .vditor-reset blockquote {
  border-left: 3px solid rgb(255, 60, 60);
  background: rgba(255, 60, 60, 0.06);
}
.vditor-host .vditor-reset code:not(.hljs):not(.highlight-chroma) {
  background: rgba(255, 60, 60, 0.1);
  color: rgb(255, 120, 120);
}
.vditor-host .vditor-reset pre > code {
  background: #0d0d0d;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  /* 代码块基础可读性：亮色文字 + 等宽字体（与文章页一致） */
  color: rgb(235 219 178) !important;
  font-family: ui-monospace, Consolas, 'Courier New', monospace !important;
  font-size: 13.5px !important;
  line-height: 1.7 !important;
}
.vditor-host .vditor-ir__marker--pre .vditor-reset { padding: 0 !important; }

/* 代码高亮：强制覆盖为全站统一的红黑配色（与文章页一致） */
.vditor-host .vditor-reset .hljs-keyword, .vditor-host .vditor-reset .hljs-selector-tag, .vditor-host .vditor-reset .hljs-deletion { color: rgb(255 90 90) !important; }
.vditor-host .vditor-reset .hljs-string, .vditor-host .vditor-reset .hljs-regexp, .vditor-host .vditor-reset .hljs-addition { color: rgb(255 160 122) !important; }
.vditor-host .vditor-reset .hljs-title, .vditor-host .vditor-reset .hljs-section { color: rgb(255 200 120) !important; }
.vditor-host .vditor-reset .hljs-title.class_, .vditor-host .vditor-reset .hljs-type, .vditor-host .vditor-reset .hljs-built_in { color: rgb(255 130 160) !important; }
.vditor-host .vditor-reset .hljs-number, .vditor-host .vditor-reset .hljs-literal, .vditor-host .vditor-reset .hljs-symbol { color: rgb(240 128 128) !important; }
.vditor-host .vditor-reset .hljs-attr, .vditor-host .vditor-reset .hljs-variable, .vditor-host .vditor-reset .hljs-property { color: rgb(235 219 178) !important; }
.vditor-host .vditor-reset .hljs-comment, .vditor-host .vditor-reset .hljs-quote, .vditor-host .vditor-reset .hljs-meta { color: rgba(255, 255, 255, 0.35) !important; font-style: italic; }

/* IR 源码标记（class 级兼容覆盖，部分版本不读 CSS 变量） */
.vditor-host .vditor-ir__marker { color: rgba(255, 255, 255, 0.32) !important; }
.vditor-host .vditor-ir__marker--heading { color: rgb(255, 90, 90) !important; }
.vditor-host .vditor-ir__marker--link { color: rgb(255, 60, 60) !important; }
.vditor-host .vditor-ir__marker--bi { color: rgb(255, 200, 120) !important; }
.vditor-host .vditor-ir__node--expand .vditor-ir__marker { opacity: 1; }

/* 工具栏下拉面板（标题级别等）悬停项红色高亮 */
.vditor-host .vditor-hint button:hover,
.vditor-host .vditor-hint--current { background: rgba(255, 60, 60, 0.18) !important; color: rgb(255, 90, 90) !important; }

/* 选中文本红色底 */
.vditor-host .vditor-reset ::selection,
.vditor-host .vditor-reset::selection { background: rgba(255, 60, 60, 0.3); }
</style>
