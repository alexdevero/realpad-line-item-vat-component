import { parseMoney, recalculateStateValues } from '../LineItemVat.utils'
import type { LineItemVatState } from '../types'

describe('parseMoney', () => {
  it('should parse whole number', () => {
    expect(parseMoney('0')).toBe(0)
    expect(parseMoney('1')).toBe(1)
    expect(parseMoney('123')).toBe(123)
  })

  it('should parse fractional numbers', () => {
    expect(parseMoney('0.01')).toBe(0.01)
    expect(parseMoney('1.5')).toBe(1.5)
    expect(parseMoney('19.99')).toBe(19.99)
  })

  it('should parse numbers with comma decimal separator', () => {
    expect(parseMoney('1,5')).toBe(1.5)
    expect(parseMoney('19,99')).toBe(19.99)
  })

  it('should return null for empty input', () => {
    expect(parseMoney('')).toBe(null)
    expect(parseMoney('   ')).toBe(null)
  })

  it('should return null for invalid input', () => {
    expect(parseMoney('abc')).toBe(null)
    expect(parseMoney('123abc')).toBe(null)
    expect(parseMoney('--1')).toBe(null)
  })

  it('should return null for non-finite numbers', () => {
    expect(parseMoney('Infinity'))
    expect(parseMoney('-Infinity'))
    expect(parseMoney('NaN'))
  })
})

describe('recalculateStateValues', () => {
  const baseState: LineItemVatState = {
    net: '100.00',
    gross: '121.00',
    vatRate: 0.21,
  }

  it('should recalculate gross when net is edited', () => {
    const result = recalculateStateValues({ ...baseState, net: '200' }, 'net')

    expect(result).toEqual({
      net: '200.00',
      gross: '242.00',
      vatRate: 0.21,
    })
  })

  it('should recalculate net when gross is edited', () => {
    const result = recalculateStateValues(
      {
        ...baseState,
        gross: '242',
      },
      'gross',
    )

    expect(result).toEqual({
      net: '200.00',
      gross: '242.00',
      vatRate: 0.21,
    })
  })

  it('should recalculate gross when VAT is edited', () => {
    const result = recalculateStateValues({ ...baseState, vatRate: 0.12 }, 'vatRate')

    expect(result).toEqual({
      net: '100.00',
      gross: '112.00',
      vatRate: 0.12,
    })
  })

  it('should return previous state when net is invalid', () => {
    const prev = { ...baseState, net: '' }
    const result = recalculateStateValues(prev, 'net')

    expect(result).toEqual(prev)
  })

  it('should return previous state when gross is invalid', () => {
    const prev = { ...baseState, net: 'abc' }
    const result = recalculateStateValues(prev, 'net')

    expect(result).toEqual(prev)
  })

  it('should not modify values when fieldType does not match available data', () => {
    const prev = { ...baseState, gross: '', net: '' }
    const result = recalculateStateValues(prev, 'vatRate')

    expect(result).toEqual(prev)
  })

  it('should keep monetary precision consistent', () => {
    const prev: LineItemVatState = {
      net: '10.1',
      gross: '',
      vatRate: 0.21,
    }

    const result = recalculateStateValues(prev, 'net')

    expect(result.net).toBe('10.10')
    expect(result.gross).toBe('12.22')
  })

  it('should handle zero VAT', () => {
    const prev: LineItemVatState = {
      net: '100',
      gross: '',
      vatRate: 0,
    }

    const result = recalculateStateValues(prev, 'net')

    expect(result).toEqual({
      net: '100.00',
      gross: '100.00',
      vatRate: 0,
    })
  })
})
