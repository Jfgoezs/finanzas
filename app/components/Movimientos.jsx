import { useState } from 'react'
import { Input, Segmented, Select } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { CATEGORIAS, formatCurrency, sumar } from '../../lib/utils'

const TODAS = [...new Set([...CATEGORIAS.gasto, ...CATEGORIAS.ingreso])]
const TANDA = 40
const simple = (texto) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export default function Movimientos({ movimientos, categoria, onCategoria, onEditar }) {
  const [tipo, setTipo] = useState('todos')
  const [buscado, setBuscado] = useState('')
  const [limite, setLimite] = useState(TANDA)

  const texto = simple(buscado.trim())
  const visibles = movimientos.filter((m) => (tipo === 'todos' || m.tipo === tipo)
    && (!categoria || m.categoria === categoria)
    && (!texto || simple(`${m.descripcion} ${m.nota ?? ''}`).includes(texto)))
  const filtrado = tipo !== 'todos' || categoria || texto
  const dias = Object.entries(agrupar(visibles.slice(0, limite)))

  return (
    <section className="ancho pb-24 pt-20">
      <header className="mb-8 flex flex-wrap items-center gap-3">
        <div className="mr-auto min-w-[16rem]">
          <h2 className="titulo">Movimientos</h2>
          <p className="mt-1.5 text-humo" aria-live="polite">{visibles.length} {filtrado ? `de ${movimientos.length}, suman ${formatCurrency(sumar(visibles, 'ingreso') - sumar(visibles, 'gasto'))}` : 'en total'}</p>
        </div>
        <Segmented value={tipo} onChange={setTipo} options={[{ value: 'todos', label: 'Todos' }, { value: 'ingreso', label: 'Ingresos' }, { value: 'gasto', label: 'Gastos' }]} />
        <Select className="w-full sm:w-52" allowClear placeholder="Categoría" aria-label="Categoría" value={categoria} onChange={(c) => onCategoria(c ?? null)} options={TODAS.map((value) => ({ value }))} />
        <Input className="w-full sm:w-60" allowClear prefix={<SearchOutlined />} placeholder="Buscar" aria-label="Buscar movimientos" value={buscado} onChange={(e) => setBuscado(e.target.value)} />
      </header>

      {!visibles.length && <p className="border-t border-grafito/15 py-10 text-lg">{filtrado ? 'Ningún movimiento coincide con estos filtros.' : 'Todavía no hay movimientos en este mes.'}</p>}
      {dias.map(([dia, suyos]) => (
        <div key={dia} className="grid gap-x-8 border-t border-grafito/15 py-3 sm:grid-cols-[9rem_minmax(0,1fr)]">
          <h3 className="py-2 text-humo first-letter:uppercase">{dayjs(dia).format('ddd D [de] MMM')}</h3>
          <ul>
            {suyos.map((m) => (
              <li key={m.id}>
                <button type="button" onClick={() => onEditar(m)} className="-mx-3 grid w-[calc(100%+1.5rem)] grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 rounded-lg px-3 py-2 text-left hover:bg-grafito/[0.05] md:grid-cols-[minmax(0,1fr)_12rem_9rem]">
                  <span>{m.descripcion}{m.nota && <span className="block text-humo md:ml-3 md:inline">{m.nota}</span>}</span>
                  <span className="order-last col-span-2 text-humo md:order-none md:col-span-1">{m.categoria}</span>
                  <span className={`text-right tabular-nums ${m.tipo === 'gasto' ? '' : 'font-semibold'}`}>{m.tipo === 'gasto' ? '−' : '+'}{formatCurrency(m.monto)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {visibles.length > limite && <button type="button" className="enlace mt-8" onClick={() => setLimite(limite + TANDA)}>Ver más</button>}
    </section>
  )
}

function agrupar(movimientos) {
  const dias = {}
  for (const m of movimientos) (dias[m.dia] ??= []).push(m)
  return dias
}
