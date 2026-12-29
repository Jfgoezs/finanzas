'use client'

import { useState, useEffect } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js'
import { motion } from 'framer-motion'
import { ConfigProvider, Modal } from 'antd'
import esES from 'antd/locale/es_ES'

// Components
import Header from './components/Dashboard/Header'
import KPICards from './components/Dashboard/KPICards'
import Filters from './components/Dashboard/Filters'
import ChartsSection from './components/Dashboard/ChartsSection'
import TransactionModal from './components/Dashboard/TransactionModal'

// Utils
import { getCurrentMonth } from '../lib/utils'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
)

const categorias = [
  'Alimentación', 'Transporte', 'Vivienda', 'Salud', 'Entretenimiento',
  'Educación', 'Ropa', 'Tecnología', 'Viajes', 'Otros', 'Nómina', 'Trabajo Extra'
]

// Función para formatear el mes actual
const getCurrentMonthFormatted = () => {
  const now = new Date()
  return now.toLocaleDateString('es-CO', { year: 'numeric', month: 'long' })
}

export default function Home() {
  const [transactions, setTransactions] = useState([])
  const [allTransactions, setAllTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState(null)
  const [filters, setFilters] = useState({
    tipo: 'todos',
    categoria: 'todas',
    mes: getCurrentMonth(),
    search: '',
  })
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 1000, // los totales y gráficas usan todo el resultado; la tabla pagina aparte
    total: 0,
    pages: 0,
  })

  const [formData, setFormData] = useState({
    descripcion: '',
    monto: '',
    tipo: 'gasto',
    categoria: '',
    fecha: new Date().toISOString().split('T')[0],
    nota: '',
  })

  // Función para traer TODAS las transacciones (sin filtros) - para la gráfica
  const fetchAllTransactions = async () => {
    try {
      const response = await fetch(`/api/transactions?limit=1000`)
      const data = await response.json()
      setAllTransactions(data.transactions || [])
    } catch (error) {
      console.error('Error fetching all transactions:', error)
    }
  }

  // Función para traer transacciones filtradas - para tabla y KPIs
  const fetchTransactions = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        ...filters,
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
      })

      const response = await fetch(`/api/transactions?${params}`)
      const data = await response.json()

      setTransactions(data.transactions || [])
      setPagination(data.pagination || { page: 1, limit: 10, total: 0, pages: 0 })
    } catch (error) {
      console.error('Error fetching transactions:', error)
      setPagination({ page: 1, limit: 10, total: 0, pages: 0 })
    } finally {
      setLoading(false)
    }
  }

  // Cargar todas las transacciones una sola vez al inicio
  useEffect(() => {
    fetchAllTransactions()
  }, [])

  // Cargar transacciones filtradas cuando cambian los filtros
  useEffect(() => {
    fetchTransactions()
  }, [filters, pagination.page])

  // KPIs calculados sobre las transacciones FILTRADAS
  const kpis = transactions.reduce(
    (acc, transaction) => {
      if (transaction.tipo === 'ingreso') {
        acc.ingresos += parseFloat(transaction.monto)
      } else {
        acc.gastos += parseFloat(transaction.monto)
      }
      return acc
    },
    { ingresos: 0, gastos: 0, balance: 0 }
  )
  kpis.balance = kpis.ingresos - kpis.gastos

  // Datos para la gráfica de gastos por categoría (usando transacciones FILTRADAS)
  const gastosPorCategoria = transactions
    .filter(t => t.tipo === 'gasto')
    .reduce((acc, transaction) => {
      const categoria = transaction.categoria
      acc[categoria] = (acc[categoria] || 0) + parseFloat(transaction.monto)
      return acc
    }, {})

  // Calcular promedios mensuales (sobre transacciones FILTRADAS)
  const datosPorMesFiltrados = transactions.reduce((acc, transaction) => {
    const fecha = new Date(transaction.fecha)
    const mesKey = `${fecha.getFullYear()}-${fecha.getMonth()}`

    if (!acc[mesKey]) {
      acc[mesKey] = { ingresos: 0, gastos: 0 }
    }

    if (transaction.tipo === 'ingreso') {
      acc[mesKey].ingresos += parseFloat(transaction.monto)
    } else {
      acc[mesKey].gastos += parseFloat(transaction.monto)
    }
    return acc
  }, {})

  const mesesConDatos = Object.values(datosPorMesFiltrados)
  const ingresosMensuales = mesesConDatos.map(d => d.ingresos)
  const gastosMensuales = mesesConDatos.map(d => d.gastos)

  const promedioIngresosMensual = ingresosMensuales.length > 0
    ? ingresosMensuales.reduce((a, b) => a + b, 0) / ingresosMensuales.length
    : 0

  const promedioGastosMensual = gastosMensuales.length > 0
    ? gastosMensuales.reduce((a, b) => a + b, 0) / gastosMensuales.length
    : 0

  // Configuración para gráfico de dona
  const doughnutData = {
    labels: Object.keys(gastosPorCategoria),
    datasets: [
      {
        data: Object.values(gastosPorCategoria),
        backgroundColor: [
          '#EF4444', '#10B981', '#3B82F6', '#F59E0B', '#8B5CF6',
          '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1'
        ],
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    ],
  }

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          font: { size: 11 }
        },
      },
    },
    cutout: '75%',
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const url = editingTransaction
        ? `/api/transactions/${editingTransaction.id}`
        : '/api/transactions'

      const method = editingTransaction ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setShowModal(false)
        setEditingTransaction(null)
        resetForm()
        fetchAllTransactions()
        fetchTransactions()
      }
    } catch (error) {
      console.error('Error saving transaction:', error)
    }
  }

  const handleEdit = (transaction) => {
    setEditingTransaction(transaction)
    setFormData({
      descripcion: transaction.descripcion,
      monto: transaction.monto.toString(),
      tipo: transaction.tipo,
      categoria: transaction.categoria,
      fecha: new Date(transaction.fecha).toISOString().split('T')[0],
      nota: transaction.nota || '',
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    Modal.confirm({
      title: '¿Eliminar transacción?',
      content: 'Esta acción no se puede deshacer.',
      okText: 'Eliminar',
      cancelText: 'Cancelar',
      okButtonProps: { danger: true },
      centered: true,
      onOk: async () => {
        try {
          const response = await fetch(`/api/transactions/${id}`, {
            method: 'DELETE',
          })
          if (response.ok) {
            fetchAllTransactions()
            fetchTransactions()
          }
        } catch (error) {
          console.error('Error deleting transaction:', error)
        }
      }
    })
  }

  const resetForm = () => {
    setFormData({
      descripcion: '',
      monto: '',
      tipo: 'gasto',
      categoria: '',
      fecha: new Date().toISOString().split('T')[0],
      nota: '',
    })
    setEditingTransaction(null)
  }

  // Validación para evitar errores durante el renderizado inicial
  const safePagination = pagination || { page: 1, limit: 10, total: 0, pages: 0 }

  return (
    <ConfigProvider
      locale={esES}
      theme={{
        token: {
          colorPrimary: '#2563EB',
          colorBgContainer: '#FFFFFF',
          colorText: '#111827',
          colorBorder: '#E5E7EB',
          borderRadius: 6,
        },
      }}
    >
      <motion.main
        className="min-h-screen bg-gray-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        <div className="mx-auto py-6 px-4 sm:px-6 lg:px-8 max-w-7xl">
          <Header />
          
          {/* Indicador del mes actual */}
          <div className="mb-4 flex justify-end">
            <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2 inline-flex items-center gap-2">
              <span className="text-blue-600 text-sm font-medium">📅 Mes actual:</span>
              <span className="text-blue-800 font-semibold">{getCurrentMonthFormatted()}</span>
            </div>
          </div>
          
          <KPICards kpis={kpis} />
          <Filters
            filters={filters}
            setFilters={setFilters}
            pagination={safePagination}
            setPagination={setPagination}
            categorias={categorias}
          />
          <ChartsSection
            allTransactions={allTransactions}
            tipoFiltro={filters.tipo}  
            doughnutData={doughnutData}
            doughnutOptions={doughnutOptions}
            transactions={transactions}
            loading={loading}
            pagination={safePagination}
            setPagination={setPagination}
            handleEdit={handleEdit}
            handleDelete={handleDelete}
            setShowModal={setShowModal}
            resetForm={resetForm}
            promedioIngresosMensual={promedioIngresosMensual}
            promedioGastosMensual={promedioGastosMensual}
          />

          <TransactionModal
            showModal={showModal}
            setShowModal={setShowModal}
            editingTransaction={editingTransaction}
            formData={formData}
            setFormData={setFormData}
            handleSubmit={handleSubmit}
            resetForm={resetForm}
            categorias={categorias}
          />
        </div>
      </motion.main>
    </ConfigProvider>
  )
}