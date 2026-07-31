<script lang="ts" setup>
import type { HTMLAttributes } from "vue";
import { cn } from "@inspira-ui/plugins";
import { SingularityBackground } from '@/components/ui/bg-singularity'
import { GlowBorder } from '@/components/ui/glow-border'

interface LampEffectProps {
  class?: HTMLAttributes["class"];
}

defineProps<LampEffectProps>();
</script>

<template>
  <div :class="cn(
  `relative z-0 w-full overflow-hidden bg-black`,
  $props.class,
)">
    <SingularityBackground :brightness="2" :saturation="1.5" class="-translate-x-[16%]" />

    <div class="relative z-50 flex flex-col items-center justify-center px-5 py-24">
      <slot />
    </div>
    <GlowBorder color="#ef4444" :border-width="1" :duration="8" />
  </div>
</template>

<style scoped>
</style>
