const moneyPrecision = 2

export const calculateNet = (gross: number, vatRate: number): number => gross / (1 + vatRate)

export const calculateGross = (net: number, vatRate: number): number => net * (1 + vatRate)

// Round only for display / final values, i.e. roundedGross = formatMoney(gross)
export const formatMoney = (amount: number): string => amount.toFixed(moneyPrecision)
