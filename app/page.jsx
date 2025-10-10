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
  'Educación', 'Ropa', 'Tecnología', 'Viajes', 'Otros', 'Nómina'
]

export default function Home() {
  const [transactions, setTransactions] = useState([])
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
    limit: 10,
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

      setTransactions(data.transactions)
      setPagination(data.pagination)
    } catch (error) {
      console.error('Error fetching transactions:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTransactions()
  }, [filters, pagination.page])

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

  // PRIMERO calcular datosPorMes
  const datosPorMes = transactions.reduce((acc, transaction) => {
    const mes = new Date(transaction.fecha).toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short'
    })
    if (!acc[mes]) {
      acc[mes] = { ingresos: 0, gastos: 0 }
    }
    if (transaction.tipo === 'ingreso') {
      acc[mes].ingresos += parseFloat(transaction.monto)
    } else {
      acc[mes].gastos += parseFloat(transaction.monto)
    }
    return acc
  }, {})

  // LUEGO calcular los promedios mensuales
  const ingresosMensuales = Object.values(datosPorMes).map(d => d.ingresos);
  const gastosMensuales = Object.values(datosPorMes).map(d => d.gastos);

  const promedioIngresosMensual = ingresosMensuales.length > 0
    ? ingresosMensuales.reduce((a, b) => a + b, 0) / ingresosMensuales.length
    : 0;

  const promedioGastosMensual = gastosMensuales.length > 0
    ? gastosMensuales.reduce((a, b) => a + b, 0) / gastosMensuales.length
    : 0;

  const gastosPorCategoria = transactions
    .filter(t => t.tipo === 'gasto')
    .reduce((acc, transaction) => {
      const categoria = transaction.categoria
      acc[categoria] = (acc[categoria] || 0) + parseFloat(transaction.monto)
      return acc
    }, {})

  // Configuración para gráficos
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

  const lineData = {
    labels: Object.keys(datosPorMes),
    datasets: [
      {
        label: 'Ingresos',
        data: Object.values(datosPorMes).map(d => d.ingresos),
        borderColor: '#10B981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        borderWidth: 3,
        tension: 0.4,
        fill: true,
      },
      {
        label: 'Gastos',
        data: Object.values(datosPorMes).map(d => d.gastos),
        borderColor: '#EF4444',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        borderWidth: 3,
        tension: 0.4,
        fill: true,
      },
    ],
  }

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(0, 0, 0, 0.1)' },
      },
      x: {
        grid: { color: 'rgba(0, 0, 0, 0.1)' },
      },
    },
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
          <KPICards kpis={kpis} />
          <Filters
            filters={filters}
            setFilters={setFilters}
            pagination={pagination}
            setPagination={setPagination}
            categorias={categorias}
          />
          <ChartsSection
            lineData={lineData}
            lineOptions={lineOptions}
            doughnutData={doughnutData}
            doughnutOptions={doughnutOptions}
            kpis={kpis}
            transactions={transactions}
            loading={loading}
            pagination={pagination}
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