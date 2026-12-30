'use client'

import { useCallback, useEffect, useState } from 'react'
import { Modal } from 'antd'
import dayjs from 'dayjs'
import { sumar, ultimosMeses } from '../lib/utils'
import Distribucion from './components/Distribucion'
import Evolucion from './components/Evolucion'
import Formulario from './components/Formulario'
import Movimientos from './components/Movimientos'
import Portada from './components/Portada'
import Resumen from './components/Resumen'

const POR_PAGINA = 1000

async function cargarTodo() {
  const todos = []
  for (let page = 1, pages = 1; page <= pages; page++) {
    const respuesta = await fetch(`/api/transactions?limit=${POR_PAGINA}&page=${page}`, { cache: 'no-store' })
    if (!respuesta.ok) throw new Error('No se pudieron cargar los movimientos')
    const datos = await respuesta.json()
    pages = datos.pagination.pages
    todos.push(...datos.transactions)
  }
  return todos.map((m) => ({ ...m, monto: Number(m.monto), dia: m.fecha.slice(0, 10) }))
}

export default function Inicio() {
  const [movimientos, setMovimientos] = useState(null)
  const [fallo, setFallo] = useState(false)
  const [mes, setMes] = useState(() => dayjs().format('YYYY-MM')) // null es todo el historial
  const [categoria, setCategoria] = useState(null)
  const [editando, setEditando] = useState(null)

  const cargar = useCallback(async () => {
    setFallo(false)
    try {
      setMovimientos(await cargarTodo())
    } catch {
      setFallo(true)
    }
  }, [])
  useEffect(() => { cargar() }, [cargar])

  if (!movimientos) {
    return (
      <main className="plata grid min-h-screen place-content-center gap-5 px-5 text-center" aria-busy={!fallo}>
        <p className="font-serif text-3xl">{fallo ? 'No pudimos cargar tus movimientos' : 'Finanzas Mini'}</p>
        {fallo && <button type="button" className="enlace justify-self-center" onClick={cargar}>Reintentar</button>}
      </main>
    )
  }

  const delMes = mes ? movimientos.filter((m) => m.dia.startsWith(mes)) : movimientos
  const meses = ultimosMeses(movimientos)
  const elegirMes = (nuevo) => { setMes(nuevo); setCategoria(null) }

  return (
    <main>
      <Portada mes={mes} onMes={elegirMes} movimientos={movimientos} ingresos={sumar(delMes, 'ingreso')} gastos={sumar(delMes, 'gasto')} onNuevo={() => setEditando({})} />
      <div className="bg-grafito text-[#e4e4e3]">
        <div className="ancho grid gap-4 py-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-4 [&>:first-child]:flex-1">
            <Evolucion meses={meses} mes={mes} onMes={elegirMes} />
            <Resumen meses={meses} />
          </div>
          <Distribucion movimientos={delMes} elegida={categoria} onElegir={setCategoria} />
        </div>
      </div>
      <Movimientos key={mes} movimientos={delMes} categoria={categoria} onCategoria={setCategoria} onEditar={setEditando} />

      <Modal open={Boolean(editando)} title={editando?.id ? 'Editar movimiento' : 'Nuevo movimiento'} footer={null} width={460} destroyOnClose onCancel={() => setEditando(null)}>
        {editando && <Formulario key={editando.id ?? 'nuevo'} movimiento={editando} onListo={() => { setEditando(null); cargar() }} />}
      </Modal>
    </main>
  )
}
