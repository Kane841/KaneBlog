<script setup lang="ts">
defineProps<{
  /** 是否显示 */
  modelValue: boolean
  /** 弹窗标题 */
  title: string
  /** 面板宽度，默认 420px */
  width?: string
}>()

const emit = defineEmits<{ (e: 'update:modelValue', v: boolean): void }>()

function close() {
  emit('update:modelValue', false)
}
</script>

<template>
  <Teleport to="body">
    <Transition name="adm-dialog">
      <div v-if="modelValue" class="adm-dialog-overlay" @click.self="close">
        <div class="adm-dialog-panel" :style="{ width: width ?? '420px' }">
          <div class="adm-dialog-head">
            <h3 class="adm-dialog-title">{{ title }}</h3>
            <button class="adm-dialog-close" aria-label="关闭" @click="close">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="size-4"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
            </button>
          </div>
          <div class="adm-dialog-body">
            <slot />
          </div>
          <div class="adm-dialog-foot">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.adm-dialog-overlay {
  position: fixed; inset: 0; z-index: 1000;
  display: flex; align-items: center; justify-content: center;
  background: rgba(0 0 0 / 0.65); backdrop-filter: blur(4px);
}
.adm-dialog-panel {
  max-width: calc(100vw - 32px); max-height: 80vh; overflow-y: auto;
  background: #0d0d0d; border: 1px solid rgba(255 60 60 / 0.25); border-radius: 14px;
  padding: 20px 22px; box-shadow: 0 8px 40px rgba(255 60 60 / 0.12);
}
.adm-dialog-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.adm-dialog-title { margin: 0; font-size: 16px; font-weight: 600; color: #fff; }
.adm-dialog-close {
  display: flex; padding: 4px; border: none; border-radius: 6px; background: none;
  color: rgb(255 255 255 / 0.4); cursor: pointer; transition: all 0.2s;
}
.adm-dialog-close:hover { color: rgb(255 60 60); background: rgba(255 60 60 / 0.1); }
.adm-dialog-close .size-4 { width: 16px; height: 16px; }
.adm-dialog-foot { display: flex; justify-content: flex-end; gap: 10px; margin-top: 18px; }

/* 过渡动画 */
.adm-dialog-enter-active, .adm-dialog-leave-active { transition: opacity 0.2s ease; }
.adm-dialog-enter-active .adm-dialog-panel, .adm-dialog-leave-active .adm-dialog-panel { transition: transform 0.2s ease; }
.adm-dialog-enter-from, .adm-dialog-leave-to { opacity: 0; }
.adm-dialog-enter-from .adm-dialog-panel, .adm-dialog-leave-to .adm-dialog-panel { transform: scale(0.94) translateY(8px); }
</style>
