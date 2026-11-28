import type { RelationshipField } from 'payload'

export const InternalLink = {
  name: 'link',
  type: 'relationship',
  relationTo: ['key-pages'],
} satisfies RelationshipField
