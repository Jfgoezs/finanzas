import { formatCurrency } from '../../lib/utils'

export default function Resumen({ meses }) {
  const conDatos = meses.filter((m) => m.ingresos || m.gastos)
  const promedio = (serie) => conDatos.reduce((total, m) => total + m[serie], 0) / Math.max(conDatos.length, 1)
  const ingresos = promedio('ingresos')
  const gastos = promedio('gastos')
  const datos = [
    ['Ingresos promedio al mes', ingresos],
    ['Gastos promedio al mes', gastos],
    ['Balance promedio al mes', ingresos - gastos],
  ]
  return (
    <dl className="grid gap-4 sm:grid-cols-3">
      {datos.map(([nombre, monto]) => (
        <div key={nombre} className="panel flex flex-col-reverse justify-end !py-5">
          <dt className="mt-1 text-[0.9375rem] leading-snug text-niebla">{nombre}</dt>
          <dd className="font-serif text-2xl">{formatCurrency(monto)}</dd>
        </div>
      ))}
    </dl>
  )
}
