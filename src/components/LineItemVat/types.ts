export type LineItemVatCellClassNames = {
  cell?: string
  input?: string
  select?: string
}

export type LineItemVatClassNames = {
  root?: string
} & LineItemVatCellClassNames

export type LineItemVatState = {
  net: string
  gross: string
  vatRate: number
}

export type FieldElement = 'input' | 'select'

export type FieldType = keyof LineItemVatState

export type VatRateOption = { label: string; value: number }
