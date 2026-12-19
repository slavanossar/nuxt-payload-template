<template>
  <Component
    :is="props.tag"
    :class="loading ? ['skeleton', props.loadingClass] : undefined"
    :aria-hidden="loading ? true : undefined"
  >
    <slot v-if="!loading" />
  </Component>
</template>

<script setup lang="ts">
import { skeletonLoadingKey } from './context'

interface Props {
  loading?: boolean
  tag?: keyof HTMLElementTagNameMap
  loadingClass?: string
}

const props = withDefaults(defineProps<Props>(), {
  loading: undefined,
  tag: 'div',
  loadingClass: '',
})

const inheritedLoading = inject(skeletonLoadingKey, undefined)
const loading = computed(
  () => props.loading ?? inheritedLoading?.value ?? false,
)
</script>
