import { useState } from 'react'
import dayjs from 'dayjs'
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatCurrency } from '../../lib/utils'

const SERIES = {
  ingresos: { nombre: 'Ingresos', color: '#ffffff' },
  gastos: { nombre: 'Gastos', color: '#a8a8a8', trazo: '5 4' }, // la línea punteada los distingue sin usar color
}

const millones = (monto) => (monto ? `${(monto / 1e6).toLocaleString('es-CO', { maximumFractionDigits: 1 })} M` : '0')

function Detalle({ active, payload, label, visibles }) {
  if (!active || !payload?.length) return null
  const mes = payload[0].payload
  const filas = visibles.map((serie) => [SERIES[serie].nombre, mes[serie]])
  if (filas.length === 2) filas.push(['Balance', mes.ingresos - mes.gastos])
  return (
    <div className="min-w-[13rem] rounded-lg bg-white px-4 py-3 text-[0.9375rem] text-grafito shadow-xl">
      <p className="mb-1.5 font-serif text-lg first-letter:uppercase">{dayjs(label).format('MMMM [de] YYYY')}</p>
      {filas.map(([nombre, monto]) => (
        <p key={nombre} className={`flex justify-between gap-6 py-0.5 ${nombre === 'Balance' ? 'mt-1.5 border-t border-grafito/15 pt-2 font-semibold' : ''}`}><span>{nombre}</span><span className="tabular-nums">{formatCurrency(monto)}</span></p>
      ))}
    </div>
  )
}

export default function Evolucion({ meses, mes, onMes }) {
  const [oculta, setOculta] = useState(null)
  const visibles = Object.keys(SERIES).filter((serie) => serie !== oculta)

  return (
    <section className="panel flex flex-col">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h2 className="titulo">Evolución financiera</h2>
        <div className="-mx-2 flex gap-1">
          {Object.entries(SERIES).map(([serie, { nombre, color, trazo }]) => (
            <button key={serie} type="button" aria-pressed={serie !== oculta} disabled={oculta !== null && serie !== oculta} title={serie === oculta ? `Mostrar ${nombre.toLowerCase()}` : `Ocultar ${nombre.toLowerCase()}`} onClick={() => setOculta(serie === oculta ? null : serie)} className={`flex h-10 items-center gap-2 rounded-full px-2.5 text-[0.9375rem] transition-colors enabled:hover:bg-white/10 ${serie === oculta ? 'text-niebla line-through' : ''}`}>
              <svg width="20" height="4" aria-hidden="true"><line x2="20" y1="2" y2="2" stroke={color} strokeWidth="2.5" strokeDasharray={trazo} /></svg>{nombre}
            </button>
          ))}
        </div>
      </header>
      <div className="h-72 md:h-auto md:min-h-[20rem] md:flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={meses} margin={{ top: 10, right: 14, left: 0, bottom: 0 }} style={{ cursor: 'pointer' }} onClick={(e) => e?.activeLabel && onMes(e.activeLabel)}>
            <CartesianGrid stroke="#ffffff" strokeOpacity={0.13} vertical={false} />
            <XAxis dataKey="clave" tickFormatter={(clave) => dayjs(clave).format('MMM').slice(0, 3)} interval="equidistantPreserveStart" tick={{ fill: '#b4b4b4', fontSize: 14 }} tickLine={false} axisLine={{ stroke: '#ffffff', strokeOpacity: 0.3 }} tickMargin={10} height={36} padding={{ left: 14, right: 14 }} />
            <YAxis tickFormatter={millones} tick={{ fill: '#b4b4b4', fontSize: 14 }} tickLine={false} axisLine={false} width={52} />
            {mes && <ReferenceLine x={mes} stroke="#ffffff" strokeOpacity={0.45} />}
            <Tooltip content={<Detalle visibles={visibles} />} cursor={{ stroke: '#ffffff', strokeOpacity: 0.3 }} />
            {visibles.map((serie) => (
              <Line key={serie} type="monotone" dataKey={serie} stroke={SERIES[serie].color} strokeWidth={2.5} strokeDasharray={SERIES[serie].trazo} dot={{ r: 3.5, fill: SERIES[serie].color, stroke: '#363636', strokeWidth: 2, strokeDasharray: 'none' }} activeDot={{ r: 6, stroke: '#363636', strokeWidth: 2 }} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 min-h-6">
        {mes && <button type="button" className="enlace" onClick={() => onMes(null)}>Ver todo el historial</button>}
      </div>
    </section>
  )
}
