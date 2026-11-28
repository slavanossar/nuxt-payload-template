<template>
  <Component
    is="svg"
    v-if="svgData"
    v-bind="svgData.attrs"
    v-html="svgData.html"
  />
</template>

<script setup lang="ts">
import type { SVGFragment } from '#graphql/exports'

interface PayloadSvgProps {
  svg?: SVGFragment | null
}

const props = defineProps<PayloadSvgProps>()
const url = computed(() => props.svg?.url)

const { data: svgData } = await useAsyncData(
  () => `payload-svg:${url.value ?? ''}`,
  async (_nuxtApp, { signal }) => {
    if (!url.value) return false

    try {
      const markup = await $fetch<string>(url.value, {
        responseType: 'text',
        signal,
      })
      return await parsePayloadSvg(markup)
    } catch {
      return false
    }
  },
)

async function parsePayloadSvg(markup: string) {
  const { optimize } = await import('svgo/browser')

  let attrs: Record<string, string> | undefined

  const { data } = optimize(markup, {
    plugins: [
      'removeScripts',
      {
        name: 'extractSvg',
        fn(root) {
          const element = root.children.find(
            (node) => node.type === 'element' && node.name === 'svg',
          )
          if (element?.type !== 'element') return

          attrs = element.attributes
          element.attributes = {}
          root.children = [element]
        },
      },
    ],
  })

  if (!attrs) return false

  return {
    attrs,
    html: data === '<svg/>' ? '' : data.slice('<svg>'.length, -'</svg>'.length),
  }
}
</script>
