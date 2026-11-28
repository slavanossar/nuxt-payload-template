import { normalizeHex } from './normalizeHex'

import type { TextField, TextFieldValidation } from 'payload'

export const Colour = {
  name: 'colour',
  type: 'text',
  hasMany: false,
  hooks: {
    beforeValidate: [
      ({ value }) =>
        typeof value === 'string' ? (normalizeHex(value) ?? value) : value,
    ],
  },
  validate: ((value, { required }) => {
    if (value == null || value === '')
      return required ? 'Choose a colour.' : true

    return Boolean(normalizeHex(value)) || 'Choose a valid colour.'
  }) as TextFieldValidation,
  admin: {
    components: {
      Field: '~/fields/Colour/ColourPicker.tsx',
    },
  },
} satisfies TextField
