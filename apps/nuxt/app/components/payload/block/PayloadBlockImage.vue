<template>
  <PayloadImage
    :image="props.block.image"
    :sizes="props.sizes"
    :lazy="props.lazy"
  />
</template>

<script setup lang="ts">
import type { ImageBlockFragment } from '#graphql/exports'

interface Props {
  sizes?: string
  lazy?: boolean
  block: ImageBlockFragment
}

const props = withDefaults(defineProps<Props>(), { sizes: '100vw' })
</script>
