'use client'

import { DatePicker, Select, Input, Button } from 'antd'
import {
  CalendarOutlined,
  SearchOutlined,
  ReloadOutlined,
  FilterOutlined,
  LeftOutlined,
  RightOutlined
} from '@ant-design/icons'
import dayjs from 'dayjs'
import { getCurrentMonth } from '../../../lib/utils'

export default function Filters({ filters, setFilters, pagination, setPagination, categorias }) {
  const handleMonthChange = (date) => {
    if (date) {
      const year = date.year()
      const month = String(date.month() + 1).padStart(2, '0')
      setFilters({ ...filters, mes: `${year}-${month}`, page: 1 })
    } else {
      setFilters({ ...filters, mes: 'todos', page: 1 })
    }
  }

  // La navegación llega hasta el mes actual
  const mesActual = dayjs().startOf('month')
  const mesSeleccionado = filters.mes !== 'todos' ? dayjs(filters.mes) : null

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FilterOutlined className="text-blue-500" />
          <h3 className="font-semibold text-gray-900">Filtros</h3>
        </div>
        <span className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">
          {pagination.total} transacciones
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tipo
          </label>
          <Select
            value={filters.tipo}
            onChange={(value) => setFilters({ ...filters, tipo: value, page: 1 })}
            className="w-full"
            options={[
              { value: 'todos', label: 'Todos' },
              { value: 'ingreso', label: 'Ingresos' },
              { value: 'gasto', label: 'Gastos' },
            ]}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Categoría
          </label>
          <Select
            value={filters.categoria}
            onChange={(value) => setFilters({ ...filters, categoria: value, page: 1 })}
            className="w-full"
            options={[
              { value: 'todas', label: 'Todas' },
              ...categorias.map(cat => ({ value: cat, label: cat }))
            ]}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Mes
          </label>
          <div className="flex gap-1">
            <Button
              icon={<LeftOutlined />}
              aria-label="Mes anterior"
              onClick={() => handleMonthChange((mesSeleccionado || mesActual).subtract(1, 'month'))}
            />
            <DatePicker
              picker="month"
              value={mesSeleccionado}
              onChange={handleMonthChange}
              disabledDate={(date) => date.isAfter(mesActual, 'month')}
              allowClear
              placeholder="Todos los meses"
              className="w-full"
              suffixIcon={<CalendarOutlined className="text-gray-400" />}
            />
            <Button
              icon={<RightOutlined />}
              aria-label="Mes siguiente"
              disabled={!mesSeleccionado || !mesSeleccionado.isBefore(mesActual, 'month')}
              onClick={() => handleMonthChange(mesSeleccionado.add(1, 'month'))}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Buscar
          </label>
          <Input
            placeholder="Descripción..."
            prefix={<SearchOutlined className="text-gray-400" />}
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
            className="w-full"
          />
        </div>
      </div>

      <div className="flex justify-end gap-2 mt-4">
        <Button
          icon={<ReloadOutlined />}
          onClick={() => {
            setFilters({
              tipo: 'todos',
              categoria: 'todas',
              mes: 'todos',
              search: '',
            })
            setPagination({ ...pagination, page: 1 })
          }}
        >
          Limpiar
        </Button>
      </div>
    </div>
  )
}