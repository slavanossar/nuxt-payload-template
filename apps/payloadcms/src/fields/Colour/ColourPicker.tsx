'use client'

import { useId } from 'react'
import {
  FieldDescription,
  FieldError,
  FieldLabel,
  TextInput,
  useField,
  withCondition,
} from '@payloadcms/ui'
import type { TextFieldClientProps } from 'payload'
import { normalizeHex } from './normalizeHex'
import './styles.css'

function ColourPicker({ field, path, readOnly }: TextFieldClientProps) {
  const id = useId()
  const { value, setValue, disabled, showError } = useField<string>({ path })
  const locked = Boolean(readOnly || field.admin?.readOnly || disabled)

  return (
    <div
      className={['field-type', 'colour-picker', field.admin?.className]
        .filter(Boolean)
        .join(' ')}
      style={field.admin?.style}
    >
      <FieldLabel
        htmlFor={id}
        label={field.label}
        localized={field.localized}
        path={path}
        required={field.required}
      />
      <FieldError path={path} showError={showError} />
      <div className="colour-picker__row">
        <input
          id={id}
          type="color"
          aria-label="Pick a colour"
          value={normalizeHex(value || '') || '#000000'}
          disabled={locked}
          onChange={(event) => {
            if (!locked) setValue(event.target.value)
          }}
        />
        <TextInput
          label=""
          hasMany={false}
          path={path}
          value={value || ''}
          readOnly={locked}
          onChange={(event) => {
            if (!locked) setValue(event.target.value)
          }}
        />
      </div>
      <FieldDescription path={path} description={field.admin?.description} />
    </div>
  )
}

export default withCondition(ColourPicker)
