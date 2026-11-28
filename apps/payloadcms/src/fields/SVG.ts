import type { UploadField } from 'payload'

export const SVG: UploadField = {
  name: 'svg',
  type: 'upload',
  relationTo: 'svgs',
}
