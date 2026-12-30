import { useState } from 'react'
import { App, Button, DatePicker, Form, Input, InputNumber, Popconfirm, Segmented, Select } from 'antd'
import dayjs from 'dayjs'
import { CATEGORIAS } from '../../lib/utils'

const conPuntos = (valor) => `${valor ?? ''}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.')

export default function Formulario({ movimiento, onListo }) {
  const { message } = App.useApp()
  const [form] = Form.useForm()
  const [ocupado, setOcupado] = useState(false)
  const tipo = Form.useWatch('tipo', form) ?? movimiento.tipo ?? 'gasto'
  const { id } = movimiento

  const enviar = async (method, datos) => {
    setOcupado(true)
    try {
      const respuesta = await fetch(`/api/transactions${id ? `/${id}` : ''}`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: datos && JSON.stringify(datos),
      })
      if (!respuesta.ok) throw new Error()
      message.success(method === 'DELETE' ? 'Movimiento eliminado' : 'Movimiento guardado')
      onListo()
    } catch {
      message.error('No se pudo guardar el cambio. Intenta de nuevo.')
      setOcupado(false)
    }
  }

  return (
    <Form
      form={form}
      className="formulario"
      layout="vertical"
      requiredMark={false}
      disabled={ocupado}
      initialValues={{ tipo: 'gasto', ...movimiento, monto: movimiento.monto && Math.round(movimiento.monto), fecha: dayjs(movimiento.dia) }}
      onFinish={({ fecha, ...datos }) => enviar(id ? 'PUT' : 'POST', { ...datos, fecha: fecha.format('YYYY-MM-DD') })}
    >
      <Form.Item name="tipo"><Segmented block options={[{ value: 'gasto', label: 'Gasto' }, { value: 'ingreso', label: 'Ingreso' }]} onChange={() => form.setFieldValue('categoria', undefined)} /></Form.Item>
      <Form.Item name="monto" label="Monto en pesos" rules={[{ required: true, message: 'Escribe el monto' }]}>
        <InputNumber className="monto" autoFocus={!id} min={1} max={999999999} precision={0} controls={false} prefix="$" inputMode="numeric" formatter={conPuntos} parser={(texto) => texto.replace(/\D/g, '')} />
      </Form.Item>
      <Form.Item name="descripcion" label="Descripción" rules={[{ required: true, whitespace: true, message: 'Escribe una descripción' }]}><Input maxLength={80} /></Form.Item>
      <div className="grid gap-x-3 sm:grid-cols-2">
        <Form.Item name="categoria" label="Categoría" rules={[{ required: true, message: 'Elige una categoría' }]}><Select placeholder="Elige una" options={CATEGORIAS[tipo].map((value) => ({ value }))} /></Form.Item>
        <Form.Item name="fecha" label="Fecha" rules={[{ required: true, message: 'Elige la fecha' }]}><DatePicker className="w-full" format="D MMM YYYY" inputReadOnly allowClear={false} disabledDate={(d) => d.isAfter(dayjs(), 'day')} /></Form.Item>
      </div>
      <Form.Item name="nota" label="Nota (opcional)"><Input maxLength={120} /></Form.Item>
      <div className="mt-6 flex justify-between gap-3">
        {id && (
          <Popconfirm title="¿Eliminar este movimiento?" okText="Eliminar" okButtonProps={{ danger: true }} onConfirm={() => enviar('DELETE')}>
            <Button danger>Eliminar</Button>
          </Popconfirm>
        )}
        <Button type="primary" htmlType="submit" loading={ocupado} className="ml-auto">{id ? 'Guardar cambios' : 'Agregar movimiento'}</Button>
      </div>
    </Form>
  )
}
