<template>
  <div ref="containerRef">
    <slot
      :info="info"
      :next="next"
      :prev="prev"
      :first="first"
      :last="last"
      :goTo="goTo"
      :reset="reset"
      :destroy="destroy"
      :setOptions="setOptions"
      :tab="tab"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { TabOptions } from '@smart-tab/core';
import { useSmartTab } from './useSmartTab';

const props = defineProps<{
  options?: Partial<TabOptions>;
}>();

const containerRef = ref<HTMLElement | null>(null);

const { info, next, prev, first, last, goTo, reset, destroy, setOptions, tab } =
  useSmartTab(containerRef, props.options ?? {});
</script>
