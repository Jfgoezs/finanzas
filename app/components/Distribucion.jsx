import { Pie, PieChart, ResponsiveContainer } from 'recharts'
import { formatCurrency, gastosPorCategoria, sumar } from '../../lib/utils'

/** Del blanco al gris medio, según el puesto de la categoría. */
function gris(i, total) {
  const luz = Math.round(255 - (145 * i) / Math.max(total - 1, 1))
  return `rgb(${luz} ${luz} ${luz})`
}

export default function Distribucion({ movimientos, elegida, onElegir }) {
  const total = sumar(movimientos, 'gasto')
  const categorias = gastosPorCategoria(movimientos).map(([nombre, monto], i, lista) => ({ nombre, monto, color: gris(i, lista.length) }))
  const activa = categorias.find((c) => c.nombre === elegida)
  const alternar = (nombre) => onElegir(nombre === elegida ? null : nombre)

  return (
    <section className="panel">
      <h2 className="titulo mb-6 flex min-h-10 items-center">Distribución de gastos</h2>
      {!categorias.length && <p className="text-niebla">No hay gastos en este periodo.</p>}
      {categorias.length > 0 && (
        <>
          <div className="relative mx-auto h-56 max-w-[14rem]" aria-hidden="true">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart accessibilityLayer={false}>
                <Pie data={categorias.map((c) => ({ ...c, fill: c.color, fillOpacity: !activa || c === activa ? 1 : 0.25 }))} dataKey="monto" nameKey="nombre" innerRadius="74%" outerRadius="100%" startAngle={90} endAngle={-270} paddingAngle={categorias.length > 1 ? 1.5 : 0} stroke="none" style={{ cursor: 'pointer', outline: 'none' }} onClick={(parte) => alternar(parte.nombre)} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
              <p className="font-serif text-2xl">{formatCurrency(activa?.monto ?? total)}</p>
              <p className="mt-0.5 text-[0.9375rem] text-niebla">{activa?.nombre ?? 'en gastos'}</p>
            </div>
          </div>
          <ul className="-mx-2 mt-6">
            {categorias.map(({ nombre, monto, color }) => (
              <li key={nombre}>
                <button type="button" aria-pressed={nombre === elegida} onClick={() => alternar(nombre)} className={`flex w-full items-center gap-3 rounded-md px-2 py-[0.4rem] text-left transition-colors hover:bg-white/10 ${nombre === elegida ? 'bg-white/10' : ''}`}>
                  <i className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: color }} />
                  <span className="mr-auto">{nombre}</span>
                  <span className="tabular-nums">{formatCurrency(monto)}</span>
                  <span className="w-10 text-right tabular-nums text-niebla">{Math.round((monto / total) * 100)} %</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
