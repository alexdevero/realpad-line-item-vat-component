import type { FocusEvent } from 'react'
import clsx from 'clsx'

import type {
  FieldElement,
  FieldType,
  LineItemVatCellClassNames,
  LineItemVatState,
  VatRateOption,
} from './types'

import classes from './LineItemVatCell.module.css'

const defaultVatRateOptions: VatRateOption[] = [
  {
    label: '0%',
    value: 0,
  },
  {
    label: '12%',
    value: 0.12,
  },
  {
    label: '21%',
    value: 0.21,
  },
]

const inputMap: Record<FieldType, FieldElement> = {
  net: 'input',
  vatRate: 'select',
  gross: 'input',
}

/**
 * Props for the LineItemVatCell component.
 *
 * @template T - The field type, which determines the value type in onChange callback.
 *   When T is 'vatRate', onChange receives a number; when T is 'net' or 'gross', it receives a string.
 */
export type LineItemVatCellProps<T extends FieldType> = {
  classNames?: LineItemVatCellClassNames
  disabled?: boolean
  fieldType: T
  value: string | number
  vatRateOptions?: VatRateOption[]
  onChange: (value: LineItemVatState[T]) => void
  onBlur?: (e: FocusEvent<HTMLInputElement | HTMLSelectElement>) => void
}

/**
 * Internal cell component for rendering individual fields (net, VAT rate, or gross) in the LineItemVat component.
 *
 * Renders either an input field (for net/gross) or a select dropdown (for VAT rate) based on the fieldType.
 * The component is type-safe: the onChange callback receives the correct type based on the field type.
 *
 * @internal This component is not part of the public API and should not be used directly.
 */
export const LineItemVatCell = <T extends FieldType>({
  classNames,
  disabled,
  fieldType,
  value,
  vatRateOptions = defaultVatRateOptions,
  onBlur,
  onChange,
}: LineItemVatCellProps<T>) => {
  const elementType = inputMap[fieldType]

  const handleChange = (stringValue: string) => {
    // Convert string to the appropriate type based on field type
    if (fieldType === 'vatRate') {
      onChange(Number(stringValue) as LineItemVatState[T])
    } else {
      onChange(stringValue as LineItemVatState[T])
    }
  }

  if (elementType === 'input') {
    return (
      <div className={clsx(classes.cell, classNames?.cell)}>
        <input
          className={clsx(classes.input, classNames?.input)}
          disabled={disabled}
          inputMode="decimal"
          value={value}
          onBlur={onBlur}
          onChange={({ target }) => handleChange(target.value)}
        />
      </div>
    )
  }

  return (
    <div className={clsx(classes.cell, classNames?.cell)}>
      <select
        className={clsx(classes.select, classNames?.select)}
        disabled={disabled}
        value={value}
        onBlur={onBlur}
        onChange={({ target }) => handleChange(target.value)}
      >
        {vatRateOptions.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}
