import { LineItemVat } from './components/LineItemVat/LineItemVat'

function Demo() {
  return (
    <div>
      <LineItemVat onChange={values => console.log(values)} />
    </div>
  )
}

export default Demo
