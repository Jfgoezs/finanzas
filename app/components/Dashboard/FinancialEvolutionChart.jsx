'use client'

import { Card } from 'antd'
import { motion } from 'framer-motion'
import { BarChartOutlined } from '@ant-design/icons'
import { getCurrentMonth } from '../../../lib/utils'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'

export default function FinancialEvolutionChart({ transactions, tipoFiltro }) {
  
  // Función para agrupar transacciones por mes según el filtro de tipo
  const processData = () => {
    if (!transactions || transactions.length === 0) {
      return []
    }

    const datosPorMes = {}
    
    transactions.forEach(transaction => {
      const fecha = new Date(transaction.fecha)
      const mesKey = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`
      const nombreMes = fecha.toLocaleDateString('es-CO', { year: 'numeric', month: 'short' })
      
      if (!datosPorMes[mesKey]) {
        datosPorMes[mesKey] = {
          nombre: nombreMes,
          ingresos: 0,
          gastos: 0,
          fecha: fecha
        }
      }
      
      // Si el filtro es "todos" o "ingresos", sumamos ingresos
      if (tipoFiltro === 'todos' || tipoFiltro === 'ingreso') {
        if (transaction.tipo === 'ingreso') {
          datosPorMes[mesKey].ingresos += parseFloat(transaction.monto)
        }
      }
      
      // Si el filtro es "todos" o "gastos", sumamos gastos
      if (tipoFiltro === 'todos' || tipoFiltro === 'gasto') {
        if (transaction.tipo === 'gasto') {
          datosPorMes[mesKey].gastos += parseFloat(transaction.monto)
        }
      }
    })

    // Últimos 12 meses en orden, sin pasar del mes actual
    const mesesOrdenados = Object.entries(datosPorMes)
      .filter(([mesKey]) => mesKey <= getCurrentMonth())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12)
      .map(([, datos]) => datos)
    
    const chartData = mesesOrdenados.map(m => ({
      mes: m.nombre,
      ingresos: m.ingresos,
      gastos: m.gastos
    }))
    
    console.log(`📊 Evolución Financiera - Filtro: ${tipoFiltro}`)
    console.log('  - Datos:', chartData)
    
    return chartData
  }

  const data = processData()

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value)
  }

  const formatYAxis = (value) => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`
    }
    if (value >= 1000) {
      return `${(value / 1000).toFixed(0)}K`
    }
    return value.toString()
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const ingresos = payload.find(p => p.dataKey === 'ingresos')?.value || 0
      const gastos = payload.find(p => p.dataKey === 'gastos')?.value || 0
      
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
          <p className="font-semibold text-gray-900 mb-2">{label}</p>
          {tipoFiltro === 'todos' || tipoFiltro === 'ingreso' ? (
            <p className="text-sm" style={{ color: '#10B981' }}>
               Ingresos: {formatCurrency(ingresos)}
            </p>
          ) : null}
          {tipoFiltro === 'todos' || tipoFiltro === 'gasto' ? (
            <p className="text-sm" style={{ color: '#EF4444' }}>
               Gastos: {formatCurrency(gastos)}
            </p>
          ) : null}
          {tipoFiltro === 'todos' && (
            <div className="mt-2 pt-2 border-t border-gray-200">
              <p className="text-sm font-semibold text-gray-900">
                 Balance: {formatCurrency(ingresos - gastos)}
              </p>
            </div>
          )}
        </div>
      )
    }
    return null
  }

  // Determinar qué líneas mostrar según el filtro
  const showIngresos = tipoFiltro === 'todos' || tipoFiltro === 'ingreso'
  const showGastos = tipoFiltro === 'todos' || tipoFiltro === 'gasto'

  // Título según el filtro
  const getTitle = () => {
    switch(tipoFiltro) {
      case 'ingreso':
        return 'Evolución de Ingresos'
      case 'gasto':
        return 'Evolución de Gastos'
      default:
        return 'Evolución Financiera'
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, delay: 0.3 }}
      className="lg:col-span-2"
    >
      <Card className="h-full border border-gray-200 shadow-sm rounded-lg">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <BarChartOutlined className="text-blue-500 text-lg" />
            <h3 className="font-semibold text-gray-900 text-base">{getTitle()}</h3>
          </div>
          <div className="flex gap-2">
            {showIngresos && (
              <div className="flex items-center gap-1 text-xs">
                <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                <span className="text-gray-600">Ingresos</span>
              </div>
            )}
            {showGastos && (
              <div className="flex items-center gap-1 text-xs">
                <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                <span className="text-gray-600">Gastos</span>
              </div>
            )}
          </div>
        </div>
        <div className="h-80">
          {data.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={data}
                margin={{ top: 20, right: 30, left: 10, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis 
                  dataKey="mes" 
                  stroke="#6b7280"
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                  interval={0}
                  angle={-45}
                  textAnchor="end"
                  height={50}
                />
                <YAxis 
                  tickFormatter={formatYAxis}
                  stroke="#6b7280"
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  wrapperStyle={{ paddingTop: '10px' }}
                  formatter={(value) => <span className="text-gray-700">{value}</span>}
                />
                {showIngresos && (
                  <Line
                    type="monotone"
                    dataKey="ingresos"
                    stroke="#10B981"
                    strokeWidth={3}
                    dot={{ fill: '#10B981', r: 4, strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 6 }}
                    name=" Ingresos"
                  />
                )}
                {showGastos && (
                  <Line
                    type="monotone"
                    dataKey="gastos"
                    stroke="#EF4444"
                    strokeWidth={3}
                    dot={{ fill: '#EF4444', r: 4, strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 6 }}
                    name=" Gastos"
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-gray-500">
              No hay datos para mostrar con el filtro actual
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  )
}