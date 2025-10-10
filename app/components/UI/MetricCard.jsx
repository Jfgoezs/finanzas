'use client'

import { Card, Popover, Button } from 'antd'
import { motion } from 'framer-motion'
import { InfoCircleOutlined } from '@ant-design/icons'

const cardVariants = {
  hidden: { scale: 0.9, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: { type: "spring", stiffness: 100 }
  },
  hover: {
    y: -4,
    transition: { type: "spring", stiffness: 400 }
  }
}

export default function MetricCard({ 
  title, 
  value, 
  formatter, 
  isCurrency = true, 
  popoverContent, 
  delay = 0,
  accentColor = "blue",
  icon
}) {
  const accentClasses = {
    blue: "border-l-blue-500",
    emerald: "border-l-emerald-500", 
    rose: "border-l-rose-500",
    amber: "border-l-amber-500"
  }

  const iconColors = {
    blue: "bg-blue-500 text-white",
    emerald: "bg-emerald-500 text-white",
    rose: "bg-rose-500 text-white", 
    amber: "bg-amber-500 text-white"
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay }}
      whileHover="hover"
      variants={cardVariants}
    >
      <Card className={`h-full border-l-4 ${accentClasses[accentColor]} border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300 rounded-lg`}>
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-2">
            {icon && (
              <div className={`p-2 rounded-md ${iconColors[accentColor]}`}>
                {icon}
              </div>
            )}
            <span className="font-semibold text-gray-900 text-sm">{title}</span>
          </div>
          
          {popoverContent && (
            <Popover content={popoverContent} trigger="hover">
              <Button 
                type="text" 
                size="small"
                icon={<InfoCircleOutlined className="text-gray-400" />}
                className="hover:bg-gray-100"
              />
            </Popover>
          )}
        </div>
        
        <div className="text-2xl font-bold text-gray-900 font-sans">
          {isCurrency ? formatter(value) : value}
        </div>
      </Card>
    </motion.div>
  )
}