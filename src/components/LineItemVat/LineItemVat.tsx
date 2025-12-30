import { useState, type FC } from 'react'
import clsx from 'clsx'

import type { FieldType, LineItemVatClassNames, LineItemVatState } from './types'
import { LineItemVatCell, type LineItemVatCellProps } from './LineItemVatCell'
import { parseMoney, recalculateStateValues } from './LineItemVat.utils'

import classes from './LineItemVat.module.css'
import { formatMoney } from './vat.utils'

// Used to render Net → VAT → Gross in logical calculation order
const lineItemsFields = ['net', 'vatRate', 'gross'] as const satisfies FieldType[]

type Props = {
  cellClassName?: string
  className?: string
  classNames?: LineItemVatClassNames
  disabled?: boolean
  initialValues?: {
    [K in keyof LineItemVatState]: number
  }
  onChange: ({ net, gross, vatRate }: { net: number; gross: number; vatRate: number }) => void
} & Pick<LineItemVatCellProps<FieldType>, 'vatRateOptions'>

/**
 * A reusable component for handling VAT calculations on invoice line items.
 *
 * This component manages three interconnected fields:
 * - **Net amount**: The amount without VAT (input field)
 * - **VAT rate**: The tax rate selected from predefined options (select dropdown)
 * - **Gross amount**: The amount with VAT included (input field)
 *
 * When any field is modified, the component automatically recalculates the other
 * fields to maintain consistency. This component is designed to be used independently
 * for each line item in an invoice, allowing multiple instances to work in parallel.
 *
 * @param {Object} props - Component props
 * @param {string} [props.className] - Optional CSS class name for the root container (merged with classNames.root)
 * @param {Object} [props.classNames] - Optional object with granular CSS class names for different parts of the component
 *   @param {string} [props.classNames.root] - CSS class name for the root container
 *   @param {string} [props.classNames.cell] - CSS class name for all cell containers
 *   @param {string} [props.classNames.input] - CSS class name for input fields (net and gross)
 *   @param {string} [props.classNames.select] - CSS class name for the select dropdown (VAT rate)
 * @param {string} [props.cellClassName] - Optional CSS class name for individual cells (deprecated, use classNames.cell instead)
 * @param {boolean} [props.disabled] - Optional flag to disable all input fields and the VAT rate dropdown.
 *   When true, users cannot interact with any field in the component.
 * @param {Object} [props.initialValues] - Optional initial values for the component, useful when loading existing invoice data.
 *   If not provided, the component starts with empty net/gross fields and a default VAT rate of 21%.
 *   @param {number} props.initialValues.net - Initial net amount (without VAT)
 *   @param {number} props.initialValues.gross - Initial gross amount (with VAT)
 *   @param {number} props.initialValues.vatRate - Initial VAT rate as a decimal (e.g., 0.21 for 21%)
 * @param {Array<Object>} [props.vatRateOptions] - Optional array of VAT rate options for the dropdown.
 *   If not provided, defaults to 0%, 12%, and 21% rates.
 *   @param {string} props.vatRateOptions[].label - Display label for the VAT rate (e.g., "21%")
 *   @param {number} props.vatRateOptions[].value - Numeric VAT rate value (e.g., 0.21 for 21%)
 * @param {Function} props.onChange - Callback function called whenever any field value changes.
 *   Receives an object with the current net amount, gross amount, and VAT rate.
 *   @param {Object} values - The current field values
 *   @param {number} values.net - The net amount (without VAT)
 *   @param {number} values.gross - The gross amount (with VAT)
 *   @param {number} values.vatRate - The selected VAT rate as a decimal (e.g., 0.21 for 21%)
 * @returns {JSX.Element} A form component with three fields for net, VAT rate, and gross amounts
 *
 * @example
 * ```tsx
 * // Basic usage
 * <LineItemVat
 *   className="line-item-vat"
 *   classNames={{
 *     root: "vat-root",
 *     cell: "vat-cell",
 *     input: "vat-input",
 *     select: "vat-select"
 *   }}
 *   vatRateOptions={[
 *     { label: '0%', value: 0 },
 *     { label: '21%', value: 0.21 }
 *   ]}
 *   onChange={({ net, gross, vatRate }) => {
 *     console.log('Net:', net, 'Gross:', gross, 'VAT Rate:', vatRate)
 *   }}
 * />
 *
 * // With initial values (e.g., when editing an existing invoice)
 * <LineItemVat
 *   initialValues={{
 *     net: 100.00,
 *     gross: 121.00,
 *     vatRate: 0.21
 *   }}
 *   onChange={({ net, gross, vatRate }) => {
 *     // Save changes to backend
 *   }}
 * />
 *
 * // Disabled state (e.g., for read-only view or locked invoices)
 * <LineItemVat
 *   disabled={true}
 *   initialValues={{
 *     net: 100.00,
 *     gross: 121.00,
 *     vatRate: 0.21
 *   }}
 *   onChange={() => {}}
 * />
 * ```
 */
export const LineItemVat: FC<Props> = ({
  className,
  classNames,
  disabled,
  initialValues,
  vatRateOptions,
  onChange,
}) => {
  const { root: rootClassName, ...cellClassNames } = classNames ?? {}

  const [values, setValues] = useState<LineItemVatState>(() => {
    if (!initialValues) {
      return { net: '', gross: '', vatRate: 0.21 }
    }

    return {
      net: formatMoney(initialValues.net),
      gross: formatMoney(initialValues.gross),
      vatRate: initialValues.vatRate,
    }
  })

  const emitChangeIfComplete = (nextValue: LineItemVatState) => {
    setValues(nextValue)

    const net = parseMoney(nextValue.net)
    const gross = parseMoney(nextValue.gross)

    if (net !== null && gross !== null) {
      onChange({
        net,
        gross,
        vatRate: nextValue.vatRate,
      })
    }
  }

  const handleFieldBlur = (fieldType: FieldType) => {
    emitChangeIfComplete(recalculateStateValues(values, fieldType))
  }

  const handleFieldChange = <T extends FieldType>(fieldType: T, value: LineItemVatState[T]) => {
    const next = { ...values, [fieldType]: value }

    if (fieldType === 'vatRate') {
      // Recalculate values right after change of vat select
      emitChangeIfComplete(recalculateStateValues(next, 'vatRate'))
    } else {
      setValues(next)
    }
  }

  return (
    <div className={clsx(classes.root, className, rootClassName)}>
      {lineItemsFields.map(field => (
        <LineItemVatCell
          key={field}
          classNames={cellClassNames}
          disabled={disabled}
          fieldType={field}
          vatRateOptions={field === 'vatRate' ? vatRateOptions : undefined}
          value={values[field]}
          onBlur={field !== 'vatRate' ? () => handleFieldBlur(field) : undefined}
          onChange={value => handleFieldChange(field, value)}
        />
      ))}
    </div>
  )
}
