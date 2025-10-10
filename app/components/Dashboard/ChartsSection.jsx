'use client'

import { Line, Doughnut } from 'react-chartjs-2'
import { Card, Table, Tag, Button, Pagination } from 'antd'
import { motion } from 'framer-motion'
import { BarChartOutlined, PieChartOutlined, PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { formatCurrency, formatDate } from '../../../lib/utils'
import { useState } from 'react'

export default function ChartsSection({
  lineData,
  lineOptions,
  doughnutData,
  doughnutOptions,
  kpis,
  transactions,
  loading,
  pagination,
  setPagination,
  handleEdit,
  handleDelete,
  setShowModal,
  resetForm,
  promedioIngresosMensual,
  promedioGastosMensual
}) {

  // Estado para la paginación local de la tabla (solo 4 items por página)
  const [tablePagination, setTablePagination] = useState({
    page: 1,
    limit: 4,
    total: transactions.length
  })

  // Calcular las transacciones a mostrar en la tabla
  const startIndex = (tablePagination.page - 1) * tablePagination.limit
  const endIndex = startIndex + tablePagination.limit
  const displayedTransactions = transactions.slice(startIndex, endIndex)

  const columns = [
    {
      title: 'Descripción',
      dataIndex: 'descripcion',
      key: 'descripcion',
      render: (text, record) => (
        <div>
          <div className="font-semibold text-gray-900">{text}</div>
          {record.nota && (
            <div className="text-sm text-gray-500">{record.nota}</div>
          )}
        </div>
      ),
    },
    {
      title: 'Categoría',
      dataIndex: 'categoria',
      key: 'categoria',
      render: (categoria) => (
        <Tag className="bg-blue-50 text-blue-700 border-none rounded font-medium">
          {categoria}
        </Tag>
      ),
    },
    {
      title: 'Tipo',
      dataIndex: 'tipo',
      key: 'tipo',
      render: (tipo) => (
        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${tipo === 'ingreso'
            ? 'bg-emerald-100 text-emerald-700'
            : 'bg-rose-100 text-rose-700'
          }`}>
          {tipo === 'ingreso' ? 'Ingreso' : 'Gasto'}
        </span>
      ),
    },
    {
      title: 'Fecha',
      dataIndex: 'fecha',
      key: 'fecha',
      render: (fecha) => {
        if (!fecha) return '-';
        const date = new Date(fecha);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return (
          <span className="text-gray-600 font-medium">
            {`${day}/${month}/${year}`}
          </span>
        );
      },
    },
    {
      title: 'Monto',
      dataIndex: 'monto',
      key: 'monto',
      render: (monto, record) => (
        <span className={`font-bold ${record.tipo === 'ingreso' ? 'text-emerald-600' : 'text-rose-600'
          }`}>
          {formatCurrency(monto)}
        </span>
      ),
    },
    {
      title: 'Acciones',
      key: 'acciones',
      render: (_, record) => (
        <div className="flex space-x-1">
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
            className="text-blue-500 hover:text-blue-700"
          />
          <Button
            type="text"
            size="small"
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.id)}
            className="text-rose-500 hover:text-rose-700"
          />
        </div>
      ),
    },
  ]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
      {/* Evolución Financiera - Ocupa 2 columnas */}
      <motion.div
        className="lg:col-span-2"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
      >
        <Card className="h-full border border-gray-200 shadow-sm rounded-lg">
          <div className="flex items-center gap-2 mb-4">
            <BarChartOutlined className="text-blue-500" />
            <h3 className="font-semibold text-gray-900">Evolución Financiera</h3>
          </div>
          <div className="h-64">
            <Line data={lineData} options={lineOptions} />
          </div>
        </Card>
      </motion.div>

      {/* Distribución de Gastos - Columna 3 */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
      >
        <Card className="h-full border border-gray-200 shadow-sm rounded-lg">
          <div className="flex items-center gap-2 mb-4">
            <PieChartOutlined className="text-emerald-500" />
            <h3 className="font-semibold text-gray-900">Distribución de Gastos</h3>
          </div>
          <div className="h-64">
            {Object.keys(doughnutData.labels || {}).length > 0 ? (
              <Doughnut data={doughnutData} options={doughnutOptions} />
            ) : (
              <div className="h-full flex items-center justify-center text-gray-500">
                No hay datos de gastos
              </div>
            )}
          </div>
        </Card>
      </motion.div>

      {/* TransactionsTable - Ocupa 2 columnas en fila 2 - CON PAGINACIÓN INDEPENDIENTE */}
      <motion.div
        className="lg:col-span-2"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.5 }}
      >
        <Card className="h-full border border-gray-200 shadow-sm rounded-lg">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Transacciones</h3>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                resetForm()
                setShowModal(true)
              }}
              className="bg-blue-500 border-blue-500 hover:bg-blue-600"
            >
              Nueva
            </Button>
          </div>

          <div className="p-4">
            {loading ? (
              <div className="flex justify-center items-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              </div>
            ) : (
              <div className="flex flex-col">
                {/* Tabla con máximo 4 filas */}
                <Table
                  dataSource={displayedTransactions}
                  columns={columns}
                  pagination={false}
                  rowKey="id"
                  scroll={{ x: 800 }}
                  size="small"
                />

                {/* Paginación local - solo para esta tabla */}
                {transactions.length > tablePagination.limit && (
                  <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200">
                    <span className="text-sm text-gray-600">
                      Mostrando {startIndex + 1} - {Math.min(endIndex, transactions.length)} de{' '}
                      {transactions.length} transacciones
                    </span>
                    <Pagination
                      current={tablePagination.page}
                      total={transactions.length}
                      pageSize={tablePagination.limit}
                      onChange={(page) => setTablePagination(prev => ({ ...prev, page }))}
                      showSizeChanger={false}
                      size="small"
                      showLessItems
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </Card>
      </motion.div>

      {/* Resumen Rápido - Columna 3 fila 2 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6 }}
      >
        <Card className="h-full border border-gray-200 shadow-sm rounded-lg">
          <div className="flex items-center gap-2 mb-4">
            <h3 className="font-semibold text-gray-900">Resumen Rápido</h3>
          </div>
          <div className="space-y-3">
            <div className="text-center p-4 bg-emerald-50 rounded">
              <div className="text-2xl font-bold text-emerald-600">
                {formatCurrency(promedioIngresosMensual)}
              </div>
              <div className="text-sm text-emerald-700">Ingresos promedio mensual</div>
            </div>
            <div className="text-center p-4 bg-rose-50 rounded">
              <div className="text-2xl font-bold text-rose-600">
                {formatCurrency(promedioGastosMensual)}
              </div>
              <div className="text-sm text-rose-700">Gastos promedio mensual</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded">
              <div className="text-2xl font-bold text-blue-600">
                {transactions.filter(t => t.tipo === 'gasto').length}
              </div>
              <div className="text-sm text-blue-700">Cantidad de gastos</div>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  )
}