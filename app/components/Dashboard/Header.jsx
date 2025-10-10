'use client'

import { motion } from 'framer-motion'
import { WalletOutlined } from '@ant-design/icons'

export default function Header() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="mb-8"
    >
      <div className="flex items-center gap-4">
        <div className="p-3 bg-white rounded-lg shadow-sm border border-gray-200">
          <WalletOutlined className="text-xl text-blue-500" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 font-sans">
            Finanzas Personales
          </h1>
        </div>
      </div>
    </motion.div>
  )
}