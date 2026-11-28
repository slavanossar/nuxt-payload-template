<template>
  <PayloadBlock v-if="block" :block="block" :lazy="props.lazy" />
</template>

<script setup lang="ts">
import type { ImageBlockFragment, VideoBlockFragment } from '#graphql/exports'

interface Props {
  lazy?: boolean
  media: (ImageBlockFragment | VideoBlockFragment)[]
}

const props = defineProps<Props>()
const block = computed(() => props.media[0])
</script>
