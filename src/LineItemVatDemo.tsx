import { LineItemVat } from './components/LineItemVat/LineItemVat'

// Simple demo showing basic usage of LineItemVat
function LineItemVatDemo() {
  return (
    <div>
      <LineItemVat
        initialValues={{ net: 100, gross: 113, vatRate: 0.13 }}
        vatRateOptions={[
          { label: '13%', value: 0.13 },
          { label: '21%', value: 0.21 },
        ]}
        onChange={values => console.log(values)}
      />
    </div>
  )
}

export default LineItemVatDemo
