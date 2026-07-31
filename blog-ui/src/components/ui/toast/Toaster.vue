<script setup lang="ts">
import { useToastState } from './useToast'

const { toasts, dismiss } = useToastState()
</script>

<template>
  <Teleport to="body">
    <div class="toaster">
      <TransitionGroup name="toast">
        <div v-for="t in toasts" :key="t.id" class="toast-item" :class="t.type" @click="dismiss(t.id)">
          <!-- 状态图标 -->
          <svg v-if="t.type === 'success'" class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
          <svg v-else-if="t.type === 'error'" class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
          <svg v-else class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></svg>
          <span class="toast-msg">{{ t.message }}</span>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.toaster {
  position: fixed;
  top: 24px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 9999;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  pointer-events: none;
}
.toast-item {
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 20px;
  border-radius: 999px;
  background: rgba(10 10 10 / 0.92);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255 60 60 / 0.5);
  box-shadow: 0 4px 24px rgba(0 0 0 / 0.6), 0 0 14px rgba(255 60 60 / 0.2);
  color: rgb(255 255 255 / 0.9);
  font-size: 14px;
  cursor: pointer;
  white-space: nowrap;
}
.toast-icon { width: 16px; height: 16px; flex-shrink: 0; }
.toast-item.success { border-color: rgba(74 222 128 / 0.5); box-shadow: 0 4px 24px rgba(0 0 0 / 0.6), 0 0 14px rgba(74 222 128 / 0.2); }
.toast-item.success .toast-icon { color: rgb(74 222 128); }
.toast-item.error .toast-icon { color: rgb(255 60 60); }
.toast-item.info { border-color: rgba(255 255 255 / 0.2); }
.toast-item.info .toast-icon { color: rgb(255 255 255 / 0.6); }

.toast-enter-active, .toast-leave-active { transition: all 0.3s ease; }
.toast-enter-from { opacity: 0; transform: translateY(-16px) scale(0.95); }
.toast-leave-to { opacity: 0; transform: translateY(-8px) scale(0.95); }
</style>
