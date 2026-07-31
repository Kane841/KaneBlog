<script setup lang="ts">
import { cn } from "@inspira-ui/plugins";
import { computed } from "vue";

interface RainbowButtonProps {
  class?: string;
  is?: string;
  speed?: number;
  /** 选中态：黑底切换为红底，关闭彩虹描边动画 */
  selected?: boolean;
}

const props = withDefaults(defineProps<RainbowButtonProps>(), {
  speed: 2,
  is: "button",
  selected: false,
});

const speedInSeconds = computed(() => `${props.speed}s`);

const baseClass =
  "rainbow-button group relative inline-flex cursor-pointer items-center justify-center rounded-xl border-0 px-8 py-2 font-medium transition-colors focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50";

const defaultClass = `${baseClass} text-primary-foreground h-11 bg-[linear-gradient(#121213,#121213),linear-gradient(#121213_50%,rgba(18,18,19,0.6)_80%,rgba(18,18,19,0)),linear-gradient(90deg,var(--color-1),var(--color-5),var(--color-3),var(--color-4),var(--color-2))] bg-size-[200%] [background-clip:padding-box,border-box,border-box] bg-origin-border [border:calc(0.08*1rem)_solid_transparent] before:absolute before:bottom-[-20%] before:left-1/2 before:z-0 before:h-1/5 before:w-3/5 before:-translate-x-1/2 before:bg-[linear-gradient(90deg,var(--color-1),var(--color-5),var(--color-3),var(--color-4),var(--color-2))] before:bg-size-[200%] before:filter-[blur(calc(0.8*1rem))] dark:bg-[linear-gradient(#fff,#fff),linear-gradient(#fff_50%,rgba(255,255,255,0.6)_80%,rgba(0,0,0,0)),linear-gradient(90deg,var(--color-1),var(--color-5),var(--color-3),var(--color-4),var(--color-2))]`;

const selectedClass = `${baseClass} rainbow-button--selected h-11 bg-[rgb(255_60_60)] text-black font-semibold shadow-[0_0_14px_rgba(255,60,60,0.35)]`;
</script>

<template>
  <component :is="is" :class="cn(props.selected ? selectedClass : defaultClass, props.class)">
    <slot />
  </component>
</template>

<style scoped>
.rainbow-button {
  --color-1: hsl(0 100% 63%);
  --color-2: hsl(270 100% 63%);
  --color-3: hsl(210 100% 63%);
  --color-4: hsl(195 100% 63%);
  --color-5: hsl(90 100% 63%);
  --speed: v-bind(speedInSeconds);
  animation: rainbow var(--speed) infinite linear;
}

.rainbow-button::before {
  animation: rainbow var(--speed) infinite linear;
}

.rainbow-button--selected {
  animation: none;
}

.rainbow-button--selected::before {
  content: none;
  display: none;
}

@keyframes rainbow {
  0% {
    background-position: 0;
  }
  100% {
    background-position: 200%;
  }
}
</style>
