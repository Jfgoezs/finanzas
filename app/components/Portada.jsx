import { DatePicker } from 'antd'
import { LeftOutlined, RightOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { formatCurrency, sumar } from '../../lib/utils'

/** Gasto frente al mes anterior; en el mes en curso, solo hasta el mismo día. */
function comparar(movimientos, mes, gastos) {
  const anterior = dayjs(mes).subtract(1, 'month')
  const enCurso = dayjs(mes).isSame(dayjs(), 'month')
  const corte = enCurso ? anterior.date(Math.min(dayjs().date(), anterior.daysInMonth())) : anterior.endOf('month')
  const prefijo = anterior.format('YYYY-MM')
  const antes = sumar(movimientos.filter((m) => m.dia.startsWith(prefijo) && m.dia <= corte.format('YYYY-MM-DD')), 'gasto')
  if (!antes) return null
  const cambio = Math.round((gastos / antes - 1) * 100)
  const cuando = enCurso ? `a esta altura de ${anterior.format('MMMM')}` : `en ${anterior.format('MMMM')}`
  return cambio === 0 ? `Lo mismo que ${cuando}` : `${Math.abs(cambio)} % ${cambio > 0 ? 'más' : 'menos'} que ${cuando}`
}

function Arco({ ingresos, balance }) {
  const queda = ingresos ? Math.max(0, Math.round((balance / ingresos) * 100)) : 0
  const texto = !ingresos ? 'Sin ingresos registrados' : balance < 0 ? 'Gastaste más de lo que entró' : 'de tus ingresos sin gastar'
  const dentro = queda >= 40 // con poco nivel, el texto va sobre la superficie
  const leyenda = (
    <div className="absolute inset-x-5 text-center" style={dentro ? { top: '1.75rem' } : { bottom: 'calc(100% + 1.25rem)' }}>
      {ingresos > 0 && balance >= 0 && <p className="font-serif text-[3.25rem] leading-none">{queda} %</p>}
      <p className={`mx-auto mt-2 max-w-[13rem] text-[0.9375rem] leading-snug ${dentro ? 'text-grafito' : 'text-plata'}`}>{texto}</p>
    </div>
  )
  return (
    <div className="relative mx-auto h-[25rem] w-full max-w-[17.5rem] overflow-hidden rounded-t-full border border-b-0 border-white/80 bg-grafito md:h-[31rem] md:max-w-[21rem]">
      <div className={`nivel absolute inset-x-0 bottom-0 ${dentro ? '' : 'text-white'}`} style={{ height: `${queda}%` }}>{leyenda}</div>
    </div>
  )
}

export default function Portada({ mes, onMes, movimientos, ingresos, gastos, onNuevo }) {
  const actual = dayjs().startOf('month')
  const fecha = mes ? dayjs(mes) : null
  const balance = ingresos - gastos
  const enCurso = fecha?.isSame(actual, 'month')
  const frase = !mes ? (balance < 0 ? 'Te faltan' : 'Has ahorrado') : balance < 0 ? (enCurso ? 'Te faltan' : 'Te faltaron') : (enCurso ? 'Te quedan' : 'Te quedaron')

  return (
    <section className="plata">
      <header className="ancho flex items-center justify-between gap-4 py-6">
        <h1 className="font-serif text-xl">Finanzas Mini</h1>
        <button type="button" className="h-11 rounded-full bg-grafito px-6 font-medium text-white transition-colors hover:bg-black" onClick={onNuevo}>Nuevo movimiento</button>
      </header>

      <div className="ancho grid items-end gap-x-16 gap-y-12 pt-8 md:grid-cols-[minmax(0,1fr)_21rem] md:pt-4">
        <div className="md:self-center md:pb-10">
          <div className="flex min-h-10 flex-wrap items-center gap-x-4 gap-y-3">
            {mes ? (
              <>
                <button type="button" className="flecha" aria-label="Mes anterior" onClick={() => onMes(fecha.subtract(1, 'month').format('YYYY-MM'))}><LeftOutlined /></button>
                <button type="button" className="flecha -ml-2" aria-label="Mes siguiente" disabled={enCurso} onClick={() => onMes(fecha.add(1, 'month').format('YYYY-MM'))}><RightOutlined /></button>
                <DatePicker className="elegir-mes" picker="month" variant="borderless" inputReadOnly allowClear={false} suffixIcon={null} format="MMMM [de] YYYY" aria-label="Mes" value={fecha} disabledDate={(d) => d.isAfter(actual, 'month')} onChange={(d) => onMes(d.format('YYYY-MM'))} />
              </>
            ) : (
              <>
                <span className="text-[1.0625rem]">Todo el historial</span>
                <button type="button" className="enlace" onClick={() => onMes(actual.format('YYYY-MM'))}>Volver a {actual.format('MMMM')}</button>
              </>
            )}
          </div>

          <p className="mt-10 font-serif text-[1.75rem] leading-none md:text-[2.25rem]">{frase}</p>
          <p className="cifra mt-2 whitespace-nowrap font-serif text-[clamp(2.75rem,12.5vw,4rem)] leading-none tracking-[-0.02em] md:text-[clamp(3.75rem,6.6vw,5.75rem)]">{formatCurrency(Math.abs(balance))}</p>

          <dl className="mt-12 grid max-w-[34rem] grid-cols-2 gap-x-8 border-t border-grafito/30 pt-5">
            <div>
              <dt className="text-humo">Entraron</dt>
              <dd className="mt-1 font-serif text-2xl">{formatCurrency(ingresos)}</dd>
            </div>
            <div>
              <dt className="text-humo">Gastaste</dt>
              <dd className="mt-1 font-serif text-2xl">{formatCurrency(gastos)}</dd>
              {mes && <dd className="mt-1.5 text-[0.9375rem] leading-snug text-humo">{comparar(movimientos, mes, gastos)}</dd>}
            </div>
          </dl>
        </div>
        <Arco ingresos={ingresos} balance={balance} />
      </div>
    </section>
  )
}
