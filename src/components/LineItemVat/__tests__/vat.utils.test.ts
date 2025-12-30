import { calculateGross, calculateNet, formatMoney } from '../vat.utils'

const vatRate = 0.21

describe('calculateGross', () => {
  it('should handle 0 correctly', () => {
    expect(calculateGross(0, vatRate)).toBe(0)
  })

  it('should calculate gross amount from net and VAT rate', () => {
    expect(calculateGross(100, vatRate)).toBeCloseTo(121)
  })

  it('should return net when VAT rate is 0', () => {
    expect(calculateGross(100, 0)).toBe(100)
  })
})

describe('calculateNet', () => {
  it('should handle 0 correctly', () => {
    expect(calculateNet(0, vatRate)).toBe(0)
  })

  it('should calculate net amount from gross and VAT rate', () => {
    expect(calculateNet(121, vatRate)).toBeCloseTo(100)
  })

  it('should return gross when VAT rate is 0', () => {
    expect(calculateNet(100, 0)).toBe(100)
  })
})

describe('formatMoney', () => {
  it('should round to two decimal places and return string', () => {
    expect(formatMoney(10.123)).toBe('10.12')
    expect(formatMoney(10.129)).toBe('10.13')
  })

  it('should handle whole numbers correctly', () => {
    expect(formatMoney(10)).toBe('10.00')
  })
})

describe('Vat calculation consistency', () => {
  it('net -> gross -> net should return original net (after rounding)', () => {
    const originalNet = 99.99

    const gross = Number(formatMoney(calculateGross(originalNet, vatRate)))
    const net = formatMoney(calculateNet(gross, vatRate))

    expect(net).toBeCloseTo(originalNet)
  })
})
