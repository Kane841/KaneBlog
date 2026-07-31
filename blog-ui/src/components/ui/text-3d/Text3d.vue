<script lang="ts" setup>
import type { HTMLAttributes } from "vue";
import { cn } from "@inspira-ui/plugins";
import { computed } from "vue";

interface Props {
  text?: string;
  tag?: string;
  textColor?: string;
  letterSpacing?: number;
  strokeColor?: string;
  shadowColor?: string;
  strokeSize?: number;
  shadow1Size?: number;
  shadow2Size?: number;
  class?: HTMLAttributes["class"];
  animate?: boolean;
  animationDuration?: number;
  hoverable?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  text: "",
  tag: "div",
  textColor: "white",
  letterSpacing: -0.1,
  strokeColor: "black",
  shadowColor: "yellow",
  strokeSize: 20,
  shadow1Size: 7,
  shadow2Size: 10,
  animate: true,
  animationDuration: 1500,
  hoverable: false,
});

const letterSpacingInCh = computed(() => {
  return `${props.letterSpacing}ch`;
});

const strokeSizeInPx = computed(() => {
  return `${props.strokeSize}px`;
});

const shadow1SizeInPx = computed(() => {
  return `${props.shadow1Size}px`;
});

const shadow2SizeInPx = computed(() => {
  return `${props.shadow2Size}px`;
});

const animationDurationInMs = computed(() => {
  return `${props.animationDuration}ms`;
});

const rootVars = computed(() => ({
  '--text-3d-color': props.textColor,
  '--text-3d-letter-spacing': `${props.letterSpacing}ch`,
  '--text-3d-stroke-size': `${props.strokeSize}px`,
  '--text-3d-stroke-color': props.strokeColor,
  '--text-3d-shadow-x': `${props.shadow1Size}px`,
  '--text-3d-shadow-y': `${props.shadow2Size}px`,
  '--text-3d-shadow-color': props.shadowColor,
}));

const textStyles = computed(() => ({
  paintOrder: 'stroke fill',
  WebkitTextStroke: `${props.strokeSize}px ${props.strokeColor}`,
  textShadow: `${props.shadow1Size}px ${props.shadow1Size}px 0px ${props.strokeColor}, ${props.shadow2Size}px ${props.shadow2Size}px 0px ${props.shadowColor}`,
  color: props.textColor,
  letterSpacing: `${props.letterSpacing}ch`,
}));
</script>

<template>
  <component :is="tag" :style="[rootVars, textStyles]" :class="cn(
  `text-3d flex items-center justify-center`,
  animate ? 'animate-text-3d' : '',
  hoverable ? 'text-3d-hoverable' : '',
  props.class,
)">
    {{ text }}
    <slot v-if="!text" />
  </component>
</template>

<style scoped>
.animate-text-3d {
  animation: wiggle v-bind(animationDurationInMs) ease-in-out infinite alternate;
  transform-origin: center;
}

.text-3d-hoverable {
  transition: transform 0.15s ease-out;
  cursor: default;
  display: inline-flex;
}

.text-3d-hoverable:hover {
  animation: wiggle v-bind(animationDurationInMs) ease-in-out 1 forwards;
  transform-origin: center;
}

@keyframes wiggle {
  0% {
    transform: rotate(0deg);
  }
  12% {
    transform: rotate(5deg);
  }
  25% {
    transform: rotate(-5deg);
  }
  38% {
    transform: rotate(3deg);
  }
  50% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(0deg);
  }
}
</style>
