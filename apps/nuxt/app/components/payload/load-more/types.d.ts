export interface PayloadListDoc {
  id: string | number
}

export interface PayloadListPage<T extends PayloadListDoc = PayloadListDoc> {
  docs: T[]
  page: number
  hasNextPage: boolean
  nextPage?: number | null
  totalDocs?: number
}

export type PayloadListItem<T> =
  NonNullable<T> extends PayloadListPage<infer TDoc> ? TDoc : never
