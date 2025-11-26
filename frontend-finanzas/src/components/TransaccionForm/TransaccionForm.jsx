import { useState, useEffect } from 'react'
import { useFinanzas } from '../../hooks/useFinanzas'
import { FaPlus, FaEdit, FaArrowDown, FaArrowUp } from 'react-icons/fa'
import './TransaccionForm.css'

export default function TransaccionForm({
  modoEdicion,
  transaccionEditando,
  setModoEdicion,
  setTransaccionEditando
}) {
  const { categorias, agregarTransaccion, actualizarTransaccion, user } = useFinanzas()

  const [form, setForm] = useState({
    tipo: 'ingreso',
    categoria_id: '',
    descripcion: '',
    monto: ''
  })

  useEffect(() => {
    if (modoEdicion && transaccionEditando) {
      setForm({
        tipo: transaccionEditando.tipo || 'ingreso',
        categoria_id: transaccionEditando.categoria_id || '',
        descripcion: transaccionEditando.descripcion || '',
        monto: transaccionEditando.monto || ''
      })
    }
  }, [modoEdicion, transaccionEditando])

  const categoriasFiltradas = categorias.filter((c) => c.tipo === form.tipo)

  const formatoQuetzal = (valor) => {
    if (!valor) return 'Q0.00'
    return `Q${Number(valor).toLocaleString('es-GT', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.categoria_id) {
      alert('Selecciona una categoría')
      return
    }

    if (!form.monto || parseFloat(form.monto) <= 0) {
      alert('Ingresa un monto válido mayor que 0')
      return
    }

    const transaccion = {
      usuario_id: user?.uid_firebase,
      categoria_id: parseInt(form.categoria_id, 10),
      monto: parseFloat(form.monto),
      descripcion: form.descripcion,
      tipo: form.tipo
    }

    try {
      if (modoEdicion && transaccionEditando) {
        await actualizarTransaccion(transaccionEditando.id, transaccion)
      } else {
        await agregarTransaccion(transaccion)
      }
      limpiarFormulario()
    } catch (error) {
      console.error('Error al guardar la transacción:', error)
      alert('No se pudo registrar la transacción.')
    }
  }

  const limpiarFormulario = () => {
    setForm({
      tipo: 'ingreso',
      categoria_id: '',
      descripcion: '',
      monto: ''
    })
    setModoEdicion(false)
    setTransaccionEditando(null)
  }

  return (
    <div className="transaccion-form">
      <div className="form-card">
        <div className="form-card-header">
          <h5 className="form-card-title">
            {modoEdicion ? (
              <>
                <FaEdit className="me-2" />
                Editar Transacción
              </>
            ) : (
              <>
                <FaPlus className="me-2" />
                Nueva Transacción
              </>
            )}
          </h5>
        </div>
        <div className="form-card-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Tipo de Transacción</label>
              <div className="type-selector">
                <button
                  type="button"
                  className={`type-option ${form.tipo === 'ingreso' ? 'active' : ''}`}
                  onClick={() => setForm({ ...form, tipo: 'ingreso', categoria_id: '' })}
                >
                  <FaArrowDown className="me-2" />
                  Ingreso
                </button>
                <button
                  type="button"
                  className={`type-option ${form.tipo === 'egreso' ? 'active' : ''}`}
                  onClick={() => setForm({ ...form, tipo: 'egreso', categoria_id: '' })}
                >
                  <FaArrowUp className="me-2" />
                  Egreso
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Categoría</label>
              <select
                className="form-select"
                value={form.categoria_id}
                onChange={(e) => setForm({ ...form, categoria_id: e.target.value })}
                required
              >
                <option value="">Seleccionar categoría</option>
                {categoriasFiltradas.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Descripción</label>
              <input
                type="text"
                className="form-input"
                placeholder="Ej: Pago de luz, venta de laptop, etc."
                value={form.descripcion}
                onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Monto</label>
              <div className="monto-input-wrapper">
                <input
                  type="number"
                  className="form-input"
                  placeholder="0.00"
                  value={form.monto}
                  onChange={(e) => setForm({ ...form, monto: e.target.value })}
                  min="0"
                  step="0.01"
                  required
                />
                {form.monto && <div className="monto-preview">{formatoQuetzal(form.monto)}</div>}
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className={`btn-submit ${modoEdicion ? 'btn-edit' : 'btn-primary'}`}>
                {modoEdicion ? 'Actualizar Transacción' : 'Guardar Transacción'}
              </button>
              {modoEdicion && (
                <button type="button" className="btn-cancel" onClick={limpiarFormulario}>
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
