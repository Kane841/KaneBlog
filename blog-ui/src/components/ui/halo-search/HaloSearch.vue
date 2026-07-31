<script lang="ts" setup>
import type { HTMLAttributes } from 'vue'
import { cn } from '@inspira-ui/plugins'

interface Props {
  class?: HTMLAttributes['class']
  modelValue?: string
  placeholder?: string
  /** 紧凑模式：适配首页筛选栏 */
  compact?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  placeholder: '搜索文章...',
  compact: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  search: [value: string]
}>()

function onInput(e: Event) {
  emit('update:modelValue', (e.target as HTMLInputElement).value)
}

function submit() {
  emit('search', props.modelValue.trim())
}
</script>

<template>
  <div
    id="halo-search"
    :class="cn(props.compact && 'halo-search--compact', props.class)"
  >
    <div class="aurora-glow" />
    <div class="outer-ring" />
    <div class="outer-ring" />
    <div class="outer-ring" />

    <div class="inner-glow" />

    <div class="main-border" />

    <div id="search-wrapper">
      <input
        :value="modelValue"
        :placeholder="placeholder"
        type="search"
        name="text"
        class="search-field"
        @input="onInput"
        @keydown.enter.prevent="submit"
      />
      <div id="text-mask" />
      <div class="search-btn-border" />
      <button
        type="button"
        class="search-btn"
        aria-label="搜索"
        @click="submit"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="search-icon">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      </button>
    </div>
  </div>
</template>

<style scoped>
#halo-search {
  display: flex;
  align-items: center;
  justify-content: center;
}

#search-wrapper {
  position: relative;
}

.search-field {
  background-color: #010201;
  border: none;
  width: 301px;
  height: 56px;
  border-radius: 10px;
  color: white;
  padding-right: 60px;
  padding-left: 16px;
  font-size: 18px;
}

.halo-search--compact .search-field {
  width: 220px;
  height: 44px;
  font-size: 14px;
  padding-right: 48px;
  padding-left: 14px;
}

.search-field::placeholder {
  color: #c0b9c0;
}

.search-field:focus {
  outline: none;
}

.search-field:autofill {
  box-shadow: 0 0 0 1000px #010201 inset;
  -webkit-text-fill-color: white;
  caret-color: white;
}

.inner-glow,
.main-border,
.outer-ring,
.aurora-glow {
  max-height: 70px;
  max-width: 314px;
  height: 100%;
  width: 100%;
  position: absolute;
  overflow: hidden;
  z-index: -1;
  border-radius: 12px;
  filter: blur(3px);
}

.halo-search--compact .inner-glow,
.halo-search--compact .main-border,
.halo-search--compact .outer-ring,
.halo-search--compact .aurora-glow {
  max-height: 54px;
  max-width: 248px;
}

.halo-search--compact .inner-glow {
  max-height: 48px;
  max-width: 242px;
}

.halo-search--compact .main-border {
  max-height: 44px;
  max-width: 238px;
}

.halo-search--compact .outer-ring {
  max-height: 50px;
  max-width: 246px;
}

.halo-search--compact .aurora-glow {
  max-height: 100px;
  max-width: 280px;
}

.inner-glow {
  max-height: 63px;
  max-width: 307px;
  border-radius: 10px;
  filter: blur(2px);
}

.inner-glow::before {
  content: "";
  z-index: -2;
  text-align: center;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) rotate(83deg);
  position: absolute;
  width: 600px;
  height: 600px;
  background-repeat: no-repeat;
  background-position: 0 0;
  filter: brightness(1.4);
  background-image: conic-gradient(
    rgba(0, 0, 0, 0) 0%,
    #a099d8,
    rgba(0, 0, 0, 0) 8%,
    rgba(0, 0, 0, 0) 50%,
    #dfa2da,
    rgba(0, 0, 0, 0) 58%
  );
  transition: all 2s;
}

.main-border {
  max-height: 59px;
  max-width: 303px;
  border-radius: 11px;
  filter: blur(0.5px);
}

.main-border::before {
  content: "";
  z-index: -2;
  text-align: center;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) rotate(70deg);
  position: absolute;
  width: 600px;
  height: 600px;
  filter: brightness(1.3);
  background-repeat: no-repeat;
  background-position: 0 0;
  background-image: conic-gradient(
    #1c191c,
    #402fb5 5%,
    #1c191c 14%,
    #1c191c 50%,
    #cf30aa 60%,
    #1c191c 64%
  );
  transition: all 2s;
}

.outer-ring {
  max-height: 65px;
  max-width: 312px;
}

.outer-ring::before {
  content: "";
  z-index: -2;
  text-align: center;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) rotate(82deg);
  position: absolute;
  width: 600px;
  height: 600px;
  background-repeat: no-repeat;
  background-position: 0 0;
  background-image: conic-gradient(
    rgba(0, 0, 0, 0),
    #18116a,
    rgba(0, 0, 0, 0) 10%,
    rgba(0, 0, 0, 0) 50%,
    #6e1b60,
    rgba(0, 0, 0, 0) 60%
  );
  transition: all 2s;
}

.aurora-glow {
  overflow: hidden;
  filter: blur(30px);
  opacity: 0.4;
  max-height: 130px;
  max-width: 354px;
}

.aurora-glow:before {
  content: "";
  z-index: -2;
  text-align: center;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) rotate(60deg);
  position: absolute;
  width: 999px;
  height: 999px;
  background-repeat: no-repeat;
  background-position: 0 0;
  background-image: conic-gradient(#000, #402fb5 5%, #000 38%, #000 50%, #cf30aa 60%, #000 87%);
  transition: all 2s;
}

#text-mask {
  pointer-events: none;
  width: 100px;
  height: 20px;
  position: absolute;
  background: linear-gradient(90deg, transparent, black);
  top: 18px;
  left: 32px;
}

.halo-search--compact #text-mask {
  top: 12px;
  left: 24px;
  width: 72px;
}

.search-btn-border {
  height: 42px;
  width: 42px;
  position: absolute;
  overflow: hidden;
  top: 7px;
  right: 7px;
  border-radius: 12px;
  pointer-events: none;
}

.halo-search--compact .search-btn-border {
  height: 32px;
  width: 32px;
  top: 6px;
  right: 6px;
  border-radius: 10px;
}

.search-btn-border::before {
  content: "";
  text-align: center;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) rotate(90deg);
  position: absolute;
  width: 600px;
  height: 600px;
  background-repeat: no-repeat;
  background-position: 0 0;
  filter: brightness(1.35);
  background-image: conic-gradient(
    rgba(0, 0, 0, 0),
    #3d3a4f,
    rgba(0, 0, 0, 0) 50%,
    rgba(0, 0, 0, 0) 50%,
    #3d3a4f,
    rgba(0, 0, 0, 0) 100%
  );
  animation: rotate 4s linear infinite;
}

.search-btn {
  position: absolute;
  top: 7px;
  right: 7px;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  color: rgb(255 255 255 / 0.85);
  background: linear-gradient(180deg, #161329, black, #1d1b4b);
}

.halo-search--compact .search-btn {
  top: 6px;
  right: 6px;
  width: 32px;
  height: 32px;
  border-radius: 10px;
}

.search-icon {
  width: 22px;
  height: 22px;
}

.halo-search--compact .search-icon {
  width: 16px;
  height: 16px;
}

#halo-search:hover > .outer-ring::before {
  transform: translate(-50%, -50%) rotate(-98deg);
}

#halo-search:hover > .aurora-glow::before {
  transform: translate(-50%, -50%) rotate(-120deg);
}

#halo-search:hover > .inner-glow::before {
  transform: translate(-50%, -50%) rotate(-97deg);
}

#halo-search:hover > .main-border::before {
  transform: translate(-50%, -50%) rotate(-110deg);
}

#halo-search:focus-within > .outer-ring::before {
  transform: translate(-50%, -50%) rotate(442deg);
  transition: all 4s;
}

#halo-search:focus-within > .aurora-glow::before {
  transform: translate(-50%, -50%) rotate(420deg);
  transition: all 4s;
}

#halo-search:focus-within > .inner-glow::before {
  transform: translate(-50%, -50%) rotate(443deg);
  transition: all 4s;
}

#halo-search:focus-within > .main-border::before {
  transform: translate(-50%, -50%) rotate(430deg);
  transition: all 4s;
}

#search-wrapper:focus-within > #text-mask {
  display: none;
}

@keyframes rotate {
  100% {
    transform: translate(-50%, -50%) rotate(450deg);
  }
}
</style>
