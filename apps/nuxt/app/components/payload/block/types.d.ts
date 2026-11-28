import type { ImageBlockFragment, VideoBlockFragment } from '#graphql/exports'
import type { MuxResolution } from '~/components/payload/mux-video/types'

export interface PayloadBlockProps {
  block: ImageBlockFragment | VideoBlockFragment
  sizes?: string
  lazy?: boolean
  minResolution?: MuxResolution
  maxResolution?: MuxResolution
}
