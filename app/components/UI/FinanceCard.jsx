'use client'

import { Card } from 'antd'
import { motion } from 'framer-motion'

export default function FinanceCard({ title, value, percent, delay = 0, color = "blue" }) {
  const colorConfigs = {
    blue: {
      gradient: "from-blue-500 to-blue-600",
      bg: "bg-blue-50",
      border: "border-blue-200",
      text: "text-blue-700",
      percentColor: "text-blue-600"
    },
    emerald: {
      gradient: "from-emerald-500 to-emerald-600",
      bg: "bg-emerald-50", 
      border: "border-emerald-200",
      text: "text-emerald-700",
      percentColor: "text-emerald-600"
    }
  }

  const config = colorConfigs[color]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay }}
      whileHover={{ y: -4 }}
      className="relative group"
    >
      <Card className={`h-full ${config.bg} border ${config.border} shadow-sm hover:shadow-md transition-all duration-300 rounded-lg overflow-hidden`}>
        <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${config.gradient}`}></div>
        <div className="text-center pt-3">
          <h3 className={`font-semibold ${config.text} text-sm mb-3`}>
            {title}
          </h3>
          <div className="text-lg font-bold text-gray-900 mb-2 font-sans">
            ${(value || 0).toLocaleString('es-ES')}
          </div>
          <div className={`text-3xl font-black ${config.percentColor} mb-2`}>
            {percent}%
          </div>
        </div>
      </Card>
    </motion.div>
  )
}