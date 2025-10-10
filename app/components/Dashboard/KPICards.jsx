'use client'

import { DollarOutlined, ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons'
import MetricCard from '../UI/MetricCard'
import { formatCurrency } from '../../../lib/utils'

export default function KPICards({ kpis }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <MetricCard
        title="Balance General"
        value={kpis.balance}
        formatter={formatCurrency}
        accentColor={kpis.balance >= 0 ? "emerald" : "rose"}
        icon={<DollarOutlined />}
        delay={0.1}
      />
      
      <MetricCard
        title="Ingresos Totales"
        value={kpis.ingresos}
        formatter={formatCurrency}
        accentColor="emerald"
        icon={<ArrowUpOutlined />}
        delay={0.2}
      />
      
      <MetricCard
        title="Gastos Totales"
        value={kpis.gastos}
        formatter={formatCurrency}
        accentColor="rose"
        icon={<ArrowDownOutlined />}
        delay={0.3}
      />
    </div>
  )
}