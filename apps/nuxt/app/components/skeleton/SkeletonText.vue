<template>
  <Component
    :is="props.tag"
    :class="{ 'inline-block': loading }"
    :style="
      loading
        ? { width: lineCount === 1 ? loadingWidths[0] : '100%' }
        : undefined
    "
    :aria-hidden="loading ? true : undefined"
  >
    <template v-if="loading">
      <span v-for="line in lineCount" :key="line" class="skeleton-text-line">
        &nbsp;
        <span
          class="skeleton skeleton-text-bar"
          :style="
            lineCount > 1 ? { width: loadingWidths[line - 1] } : undefined
          "
        />
      </span>
    </template>
    <slot v-else />
  </Component>
</template>

<script setup lang="ts">
import { skeletonLoadingKey } from './context'

interface Props {
  loading?: boolean
  tag?: 'p' | 'span' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  lines?: number
  loadingWidth?: string | string[]
}

const props = withDefaults(defineProps<Props>(), {
  loading: undefined,
  tag: 'span',
  lines: 1,
  loadingWidth: '100%',
})

const inheritedLoading = inject(skeletonLoadingKey, undefined)

const loading = computed(
  () => props.loading ?? inheritedLoading?.value ?? false,
)

const lineCount = computed(() =>
  Number.isSafeInteger(props.lines) && props.lines > 0 ? props.lines : 1,
)

const loadingWidths = computed(() =>
  Array.isArray(props.loadingWidth)
    ? props.loadingWidth
    : Array<string>(lineCount.value).fill(props.loadingWidth),
)

watchEffect(() => {
  const widths = loadingWidths.value

  if (widths.length !== lineCount.value) {
    throw new TypeError(
      `SkeletonText: expected one loading-width value per line (${lineCount.value} total).`,
    )
  }

  for (const [index, width] of widths.entries()) {
    if (
      typeof width !== 'string' ||
      (import.meta.client && !CSS.supports('width', width))
    ) {
      throw new TypeError(
        `SkeletonText: invalid loading-width "${width}" on line ${index + 1}. Expected a valid CSS width string.`,
      )
    }
  }
})
</script>

<style scoped>
@reference '#css';

.skeleton-text-line {
  @apply relative block;
}

.skeleton-text-bar {
  @apply absolute top-0 left-0 h-[1em] w-full rounded-[0.25em];
}
</style>
