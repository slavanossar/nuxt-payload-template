import type { BlocksField } from 'payload'

export default {
  name: 'media',
  type: 'blocks',
  maxRows: 1,
  blocks: [],
  blockReferences: ['imageBlock', 'videoBlock'],
} satisfies BlocksField
