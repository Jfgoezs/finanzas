'use client'

import { Modal, Input, Select, Button, DatePicker } from 'antd'
import { motion, AnimatePresence } from 'framer-motion'
import dayjs from 'dayjs'

const modalVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { type: "spring", stiffness: 300, damping: 30 }
  }
}

export default function TransactionModal({ 
  showModal, 
  setShowModal, 
  editingTransaction, 
  formData, 
  setFormData, 
  handleSubmit, 
  resetForm,
  categorias 
}) {
  // Categorías específicas para ingresos
  const categoriasIngresos = ['Nómina', 'Otros']
  // Categorías para gastos (las que ya tenías)
  const categoriasGastos = categorias.filter(cat => !['Nómina', 'Otros'].includes(cat))

  const categoriasDisponibles = formData.tipo === 'ingreso' ? categoriasIngresos : categoriasGastos

  return (
    <AnimatePresence>
      {showModal && (
        <motion.div 
          className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div 
            className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto shadow-lg border border-gray-200"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
          >
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                {editingTransaction ? 'Editar Transacción' : 'Nueva Transacción'}
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Descripción *
                  </label>
                  <Input
                    size="large"
                    required
                    value={formData.descripcion}
                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                    placeholder="Ej: Salario, Comida, Transporte..."
                    className="rounded"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Monto (COP) *
                  </label>
                  <Input
                    size="large"
                    type="number"
                    step="0.01"
                    required
                    value={formData.monto}
                    onChange={(e) => setFormData({ ...formData, monto: e.target.value })}
                    placeholder="0.00"
                    className="rounded"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tipo *
                    </label>
                    <Select
                      size="large"
                      required
                      value={formData.tipo}
                      onChange={(value) => setFormData({ ...formData, tipo: value, categoria: '' })}
                      className="w-full rounded"
                      options={[
                        { value: 'gasto', label: 'Gasto' },
                        { value: 'ingreso', label: 'Ingreso' },
                      ]}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Categoría *
                    </label>
                    <Select
                      size="large"
                      required
                      value={formData.categoria}
                      onChange={(value) => setFormData({ ...formData, categoria: value })}
                      placeholder="Seleccionar"
                      className="w-full rounded"
                      options={categoriasDisponibles.map(cat => ({ value: cat, label: cat }))}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fecha *
                  </label>
                  <DatePicker
                    size="large"
                    value={formData.fecha ? dayjs(formData.fecha) : null}
                    onChange={(date) => setFormData({ ...formData, fecha: date ? date.format('YYYY-MM-DD') : '' })}
                    disabledDate={(date) => date.isAfter(dayjs(), 'day')}
                    className="w-full rounded"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nota (Opcional)
                  </label>
                  <Input.TextArea
                    rows={3}
                    value={formData.nota}
                    onChange={(e) => setFormData({ ...formData, nota: e.target.value })}
                    placeholder="Notas adicionales..."
                    className="rounded"
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-4">
                  <Button
                    size="large"
                    onClick={() => {
                      setShowModal(false)
                      resetForm()
                    }}
                    className="rounded"
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="primary"
                    size="large"
                    htmlType="submit"
                    className="bg-blue-500 border-blue-500 hover:bg-blue-600 rounded"
                  >
                    {editingTransaction ? 'Actualizar' : 'Crear'}
                  </Button>
                </div>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}