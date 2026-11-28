<template>
  <PayloadBlockImage
    v-if="props.block.blockType === 'imageBlock' && 'image' in props.block"
    :block="props.block"
    :sizes="props.sizes"
    :lazy="props.lazy"
  />
  <PayloadBlockVideo
    v-else-if="props.block.blockType === 'videoBlock' && 'video' in props.block"
    :block="props.block"
    :min-resolution="props.minResolution"
    :max-resolution="props.maxResolution"
  />
</template>

<script setup lang="ts">
import type { PayloadBlockProps } from './types'

const props = defineProps<PayloadBlockProps>()
</script>
