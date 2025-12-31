export type LineItemVatCellClassNames = {
  cell?: string
  input?: string
  select?: string
}

export type LineItemVatClassNames = {
  root?: string
} & LineItemVatCellClassNames

export type FieldElement = 'input' | 'select'

export type VatRateOption = { label: string; value: number }

export type LineItemVatDTO = {
  net: number
  gross: number
  vatRate: number
}

export type LineItemVatState = Omit<LineItemVatDTO, 'net' | 'gross'> & {
  net: string
  gross: string
}

export type FieldType = keyof LineItemVatState
