<template>
  <svg
    v-if="svgData"
    class="h-auto max-w-full"
    v-bind="svgData.attrs"
    v-html="svgData.html"
  />
</template>

<script setup lang="ts">
import type { SVGFragment } from '#graphql/exports'

const props = defineProps<{ svg?: SVGFragment | null }>()
const { siteUrl, payloadSvgBlobOrigin } = useRuntimeConfig().public
const url = computed(() => {
  if (!props.svg?.url) return

  try {
    const siteOrigin = new URL(siteUrl).origin
    const asset = new URL(props.svg.url, siteOrigin)
    if (
      ['http:', 'https:'].includes(asset.protocol) &&
      !asset.username &&
      !asset.password &&
      (asset.origin === siteOrigin || asset.origin === payloadSvgBlobOrigin)
    ) {
      return asset.href
    }
  } catch {
    return
  }
})

const { data: svgData } = await useAsyncData(
  () => `payload-svg:${url.value ?? ''}`,
  async (_nuxtApp, { signal }) => {
    if (!url.value) return false

    try {
      const response = await fetch(url.value, {
        signal,
        credentials: 'omit',
        redirect: 'error',
      })
      if (!response.ok) return false

      return await parseSvg(await response.text())
    } catch {
      return false
    }
  },
)

async function parseSvg(markup: string) {
  const { optimize } = await import('svgo/browser')
  let attrs: Record<string, string> | undefined

  const { data } = optimize(markup, {
    plugins: [
      {
        name: 'removeEmbeddedHtml',
        fn: () => ({
          element: {
            enter(node, parent) {
              const name = node.name.split(':').pop()?.toLowerCase()
              if (
                name &&
                [
                  'foreignobject',
                  'animate',
                  'animatecolor',
                  'animatemotion',
                  'animatetransform',
                  'set',
                ].includes(name)
              ) {
                parent.children = parent.children.filter(
                  (child) => child !== node,
                )
              }
              if (name === 'desc' || name === 'title') {
                node.children = node.children.filter(
                  (child) => child.type === 'text',
                )
              }
            },
          },
        }),
      },
      'removeScripts',
      {
        name: 'removeUnknownsAndDefaults',
        params: {
          defaultAttrs: false,
          uselessOverrides: false,
        },
      },
      {
        name: 'extractSvg',
        fn(root) {
          const svg = root.children.find(
            (node) => node.type === 'element' && node.name === 'svg',
          )
          if (svg?.type !== 'element') return

          attrs = svg.attributes
          svg.attributes = {}
          root.children = [svg]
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
