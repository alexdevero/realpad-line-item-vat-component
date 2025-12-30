import type { FieldType, LineItemVatState } from './types'
import { calculateGross, calculateNet, formatMoney } from './vat.utils'

/**
 * Parses a string value from an HTML input element into a number.
 *
 * Handles comma-to-dot conversion for decimal numbers (e.g., "1,5" becomes 1.5).
 * Returns null if the value is empty, undefined, or cannot be parsed as a valid number.
 *
 * @param {string} [value] - The string value to parse, typically from an HTML input element
 * @returns {number | null} The parsed number, or null if the value is invalid or empty
 *
 * @example
 * parseMoneyValue("123.45") // returns 123.45
 * parseMoneyValue("1,5")    // returns 1.5
 * parseMoneyValue("")       // returns null
 * parseMoneyValue("abc")    // returns null
 */
export const parseMoney = (value?: string): number | null => {
  const trimmedValue = value?.trim()
  if (!trimmedValue) return null

  const normalizedValue = trimmedValue.replace(',', '.')
  const parsedValue = Number(normalizedValue)

  return Number.isFinite(parsedValue) ? parsedValue : null
}

export const recalculateStateValues = (
  prev: LineItemVatState,
  fieldType: FieldType,
): LineItemVatState => {
  const net = parseMoney(prev.net)
  const gross = parseMoney(prev.gross)
  const vat = prev.vatRate

  if (fieldType === 'net' && net !== null) {
    const calculatedGross = calculateGross(net, vat)

    return {
      ...prev,
      net: formatMoney(net),
      gross: formatMoney(calculatedGross),
    }
  }
  if (fieldType === 'vatRate' && net !== null) {
    const calculatedGross = calculateGross(net, vat)

    return {
      ...prev,
      net: formatMoney(net),
      gross: formatMoney(calculatedGross),
    }
  }
  if (fieldType === 'gross' && gross !== null) {
    const calculatedNet = calculateNet(gross, vat)

    return {
      ...prev,
      net: formatMoney(calculatedNet),
      gross: formatMoney(gross),
    }
  }

  return prev
}
