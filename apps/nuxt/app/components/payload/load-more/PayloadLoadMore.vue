<template>
  <template v-for="doc in docs" :key="doc.id">
    <slot :loading="false" :doc="doc" />
  </template>
  <template v-if="loading">
    <template v-for="n in props.limit" :key="n">
      <slot :loading="true" />
    </template>
  </template>
  <template v-else-if="!error && docs.length === 0">
    <slot name="empty">
      <div class="col-span-full">
        <p class="py-10 text-center">No {{ props.collection }} found</p>
      </div>
    </slot>
  </template>
  <div ref="sentinel" class="col-span-full">
    <slot v-if="error" name="error" :error="error" :retry="retry">
      <div class="flex flex-col items-center gap-4" role="alert">
        <p>Unable to load {{ props.collection }}. Please try again.</p>
        <button
          type="button"
          class="rounded border px-4 py-2 disabled:opacity-50"
          :disabled="loading"
          @click="retry"
        >
          Try again
        </button>
      </div>
    </slot>
    <slot
      v-else-if="hasNextPage"
      name="button"
      :loading="loading"
      :load-more="loadMore"
    >
      <div class="pt-10 text-center xl:pt-16">
        <button
          type="button"
          class="rounded border px-4 py-2 disabled:opacity-50"
          :disabled="loading"
          @click="loadMore"
        >
          {{ loading ? 'Loading…' : 'Load more' }}
        </button>
      </div>
    </slot>
    <span
      class="sr-only"
      role="status"
      aria-live="polite"
      v-text="
        loading
          ? `Loading ${props.collection}…`
          : `${docs.length} ${props.collection} loaded`
      "
    />
  </div>
</template>

<script
  setup
  lang="ts"
  generic="
    TData extends Record<string, PayloadListPage | null | undefined>,
    TVariables extends Record<string, unknown> & {
      page?: number | null
      limit?: number | null
    },
    TKey extends keyof TData & string
  "
>
import type { TypedDocumentNode } from '@graphql-typed-document-node/core'
import type { PayloadListItem, PayloadListPage } from './types'

interface Props {
  auto?: boolean
  autoPages?: number /** Number of automatic pages before requiring another button click. */
  collection: TKey
  limit?: number
  query: TypedDocumentNode<TData, TVariables>
  variables: Omit<TVariables, 'page' | 'limit'>
}

interface Slots {
  default: (
    props:
      | { loading: true; doc?: never }
      | { loading: false; doc: PayloadListItem<TData[TKey]> },
  ) => unknown
  empty: () => unknown
  error: (props: { error: Error; retry: () => Promise<void> }) => unknown
  button: (props: {
    loading: boolean
    loadMore: () => Promise<void>
  }) => unknown
}

const props = withDefaults(defineProps<Props>(), {
  auto: false,
  autoPages: 3,
  limit: 12,
})

defineSlots<Slots>()

defineOptions({ inheritAttrs: false })

const queryVariables = computed(
  () =>
    ({
      ...props.variables,
      limit: props.limit,
      page: 1,
    }) as TVariables,
)

const {
  result,
  loading: queryLoading,
  error: queryError,
  fetchMore,
  refetch,
} = useQuery<TData, TVariables>(() => props.query, queryVariables, {
  // Reuse the SSR-populated cache so the first client render matches the HTML.
  fetchPolicy: 'cache-first',
  notifyOnNetworkStatusChange: true,
  keepPreviousResult: false,
})

// Keep appended pages stable across Apollo's intermediate status/error results.
const appendedCollection = shallowRef<PayloadListPage>()
const collection = computed(
  () => appendedCollection.value ?? result.value?.[props.collection],
)
const docs = computed(
  () => (collection.value?.docs ?? []) as PayloadListItem<TData[TKey]>[],
)

const hasNextPage = computed(() => collection.value?.hasNextPage ?? false)
const pending = ref(false)
const loading = computed(() => queryLoading.value || pending.value)
const pageError = shallowRef<Error>()
const error = computed(() => pageError.value ?? queryError.value ?? undefined)
const autoRemaining = ref(props.autoPages)
let queryVersion = 0

// Reset everything when the query, collection, or variables change.
watch(
  [() => props.query, () => props.collection, () => queryVariables],
  () => {
    queryVersion++
    appendedCollection.value = undefined
    pending.value = false
    pageError.value = undefined
    autoRemaining.value = props.autoPages
  },
  { flush: 'sync' },
)

async function fetchNextPage() {
  if (loading.value || !hasNextPage.value) return

  const requestQueryVersion = queryVersion
  const key = props.collection
  const nextPage =
    collection.value?.nextPage ?? (collection.value?.page ?? 1) + 1
  const existing = collection.value?.docs ?? []
  let merged: PayloadListPage | undefined
  pending.value = true
  pageError.value = undefined

  try {
    await fetchMore({
      variables: { ...queryVariables.value, page: nextPage },
      updateQuery(previous, { fetchMoreResult }) {
        // Never append a response from an old set of filters to the current list
        if (queryVersion !== requestQueryVersion || !fetchMoreResult?.[key])
          return previous

        // Extra check to prevent appending duplicates
        const incoming = fetchMoreResult[key]!
        const seen = new Set(existing.map((doc) => doc.id))
        const appended = incoming.docs.filter((doc) => {
          if (seen.has(doc.id)) return false

          seen.add(doc.id)
          return true
        })

        merged = { ...incoming, docs: [...existing, ...appended] }

        return { ...previous, [key]: merged }
      },
    })

    if (queryVersion === requestQueryVersion && merged)
      appendedCollection.value = merged
  } catch (cause) {
    if (queryVersion === requestQueryVersion) {
      pageError.value =
        cause instanceof Error ? cause : new Error(String(cause))
    }
  } finally {
    if (queryVersion === requestQueryVersion) pending.value = false
  }
}

async function loadMore() {
  if (loading.value) return

  autoRemaining.value = props.autoPages
  await fetchNextPage()
}

async function retry() {
  if (loading.value) return

  if (collection.value) {
    await loadMore()
    return
  }

  const requestQueryVersion = queryVersion
  pending.value = true
  pageError.value = undefined

  try {
    await refetch()
  } catch (cause) {
    if (queryVersion === requestQueryVersion) {
      pageError.value =
        cause instanceof Error ? cause : new Error(String(cause))
    }
  } finally {
    if (queryVersion === requestQueryVersion) pending.value = false
  }
}

const sentinel = useTemplateRef('sentinel')
const isVisible = useElementVisibility(sentinel, {
  rootMargin: '0px 0px 600px 0px',
  threshold: 0,
})

watch(
  [isVisible, loading, hasNextPage, error, () => props.auto],
  async () => {
    if (
      !props.auto ||
      !isVisible.value ||
      loading.value ||
      error.value ||
      !hasNextPage.value ||
      autoRemaining.value <= 0
    )
      return

    autoRemaining.value--
    await fetchNextPage()
  },
  { flush: 'post' },
)
</script>
