<template>
  <PayloadMuxVideo
    autoplay
    loop
    muted
    playsinline
    :video="props.block.video"
    :min-resolution="props.minResolution"
    :max-resolution="props.maxResolution"
  />
</template>

<script setup lang="ts">
import type { VideoBlockFragment } from '#graphql/exports'
import type { MuxResolution } from '../mux-video/types'

interface Props {
  block: VideoBlockFragment
  minResolution?: MuxResolution
  maxResolution?: MuxResolution
}

const props = defineProps<Props>()
</script>
