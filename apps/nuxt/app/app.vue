<template>
  <div class="relative">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <ClientOnly>
      <DevOnly>
        <DevGrid />
      </DevOnly>
    </ClientOnly>
  </div>
</template>

<script lang="ts" setup>
import { provideSSRWidth } from '@vueuse/core'

import { useGlobalsStore } from '~/stores/globals'

import type { UseSeoMetaInput } from '@unhead/vue'

provideSSRWidth(390)

const config = useRuntimeConfig()

const globalsStore = useGlobalsStore()
await globalsStore.load()

/**
 * SEO / Meta
 */
const seoMeta: UseSeoMetaInput = {
  ogImageWidth: 1200,
  ogImageHeight: 630,
  twitterCard: 'summary_large_image',
}

seoMeta.title = seoMeta.ogTitle =
  globalsStore.siteSettings?.meta?.title || config.public.siteName

seoMeta.description = seoMeta.ogDescription =
  globalsStore.siteSettings?.meta?.description || ''

const opengraphImage = globalsStore.siteSettings?.meta?.image

if (opengraphImage?.sizes?.opengraph?.url) {
  seoMeta.ogImage = opengraphImage.sizes.opengraph.url
}

useSeoMeta(seoMeta)

const title = globalsStore.siteSettings?.meta?.title || config.public.siteName
const themeColour = '#000000'

/**
 * Head / Favicon
 */
useHead({
  bodyAttrs: {
    class: 'min-h-full font-body antialiased',
  },
  htmlAttrs: {
    class: 'h-full',
    lang: config.public.language,
  },
  meta: [
    { charset: 'utf-8' },
    {
      name: 'viewport',
      content: 'width=device-width, initial-scale=1',
    },
    { name: 'apple-mobile-web-app-title', content: title },
    { name: 'msapplication-TileColor', content: themeColour },
    { name: 'msapplication-config', content: '/browserconfig.xml' },
    { name: 'theme-color', content: themeColour },
  ],
  link: [
    {
      rel: 'apple-touch-icon',
      sizes: '180x180',
      href: '/favicon/apple-touch-icon.png',
    },
    {
      rel: 'icon',
      type: 'image/png',
      sizes: '32x32',
      href: '/favicon/favicon-32x32.png',
    },
    {
      rel: 'icon',
      type: 'image/png',
      sizes: '16x16',
      href: '/favicon/favicon-16x16.png',
    },
    { rel: 'manifest', href: '/site.webmanifest' },
    {
      rel: 'mask-icon',
      href: '/favicon/safari-pinned-tab.svg',
      color: themeColour,
    },
    {
      rel: 'shortcut icon',
      href: '/favicon/favicon.ico',
    },
  ],
})
</script>
