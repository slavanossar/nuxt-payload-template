import type { InjectionKey, ComputedRef } from 'vue'

export const skeletonLoadingKey: InjectionKey<ComputedRef<boolean>> =
  Symbol('skeletonLoading')
