<template>
  <slot :loading="loading" />
</template>

<script setup lang="ts">
import { skeletonLoadingKey } from './context'

interface Slots {
  default: (props: { loading: boolean }) => unknown
}

defineOptions({ inheritAttrs: false })

interface Props {
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: undefined,
})

defineSlots<Slots>()

const inheritedLoading = inject(skeletonLoadingKey, undefined)
const loading = computed(
  () => props.loading ?? inheritedLoading?.value ?? false,
)

provide(skeletonLoadingKey, loading)
</script>
