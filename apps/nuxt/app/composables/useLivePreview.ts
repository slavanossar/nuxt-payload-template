import { ready, subscribe, unsubscribe } from '@payloadcms/live-preview'

const blockTypenames: Readonly<Record<string, string>> = {
  imageBlock: 'ImageBlock',
  videoBlock: 'VideoBlock',
}

const linkTypenames: Readonly<Record<string, string>> = {}

// Keep these aliases in sync with the GraphQL fragments used by preview pages.
const fieldAliases: Readonly<Record<string, Record<string, string>>> = {}

// Payload sends REST-shaped data, while page components use GraphQL fragments.
function normalizePreviewData(value: unknown): void {
  if (!value || typeof value !== 'object') return

  const record = value as Record<string, unknown>

  if (
    !record.__typename &&
    typeof record.blockType === 'string' &&
    Object.hasOwn(blockTypenames, record.blockType)
  ) {
    record.__typename = blockTypenames[record.blockType]
  }

  if (
    typeof record.relationTo === 'string' &&
    Object.hasOwn(linkTypenames, record.relationTo) &&
    record.value &&
    typeof record.value === 'object' &&
    !Array.isArray(record.value)
  ) {
    const relatedDocument = record.value as Record<string, unknown>
    relatedDocument.__typename ??= linkTypenames[record.relationTo]
  }

  for (const child of Object.values(record)) {
    normalizePreviewData(child)
  }

  if (
    typeof record.__typename === 'string' &&
    Object.hasOwn(fieldAliases, record.__typename)
  ) {
    for (const [alias, field] of Object.entries(
      fieldAliases[record.__typename]!,
    )) {
      if (Object.hasOwn(record, field) && !Object.hasOwn(record, alias)) {
        record[alias] = record[field]
      }
    }
  }
}

export const useLivePreview = <T extends Record<string, any>>(props: {
  depth?: number
  initialData: MaybeRefOrGetter<T>
}): {
  data: Ref<T>
  isLoading: Ref<boolean>
} => {
  const route = useRoute()
  const runtimeConfig = useRuntimeConfig()
  const serverURL = runtimeConfig.public.siteUrl
  const apiRoute = runtimeConfig.public.payloadApiRoute

  const { depth = 0, initialData } = props
  const data = ref(toValue(initialData)) as Ref<T>
  watch(
    () => toValue(initialData),
    (value) => {
      data.value = value
    },
  )
  const isLoading = ref(true)
  const hasSentReadyMessage = ref(false)

  let subscription: ((event: MessageEvent) => Promise<void> | void) | undefined

  const onChange = (mergedData: T) => {
    normalizePreviewData(mergedData)
    data.value = mergedData
    isLoading.value = false
  }

  onMounted(() => {
    if (!route.query.preview) {
      isLoading.value = false
      return
    }

    subscription = subscribe({
      apiRoute,
      callback: onChange,
      depth,
      initialData: toValue(initialData),
      serverURL,
    })

    if (!hasSentReadyMessage.value) {
      hasSentReadyMessage.value = true

      ready({ serverURL })
    }
  })

  onUnmounted(() => {
    if (subscription) unsubscribe(subscription)
  })

  return { data, isLoading }
}
