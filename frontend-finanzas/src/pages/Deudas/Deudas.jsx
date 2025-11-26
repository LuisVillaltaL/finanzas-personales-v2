import { useEffect, useMemo, useState } from 'react'
import { FaPlus, FaSave, FaTimes, FaEdit, FaTrash, FaMoneyCheckAlt, FaMoneyBillWave } from 'react-icons/fa'
import RadiografiaDeudas from '../../components/RadiografiaDeudas'
import { useFinanzas } from '../../hooks/useFinanzas'
import './Deudas.css'

const estadoInicial = {
  nombre: '',
  monto: '',
  tasa_anual: '',
  cuota_mensual: '',
  saldo_actual: '',
  descripcion: '',
  fecha_registro: ''
}

const mensajesMotivadores = [
  "¡Excelente! 🎉 Cada pago te acerca más a tu libertad financiera.",
  "¡Muy bien! 💪 Estás haciendo un gran progreso con tu deuda.",
  "¡Fantástico! ⭐ Tu disciplina financiera es admirable.",
  "¡Sigue así! 🚀 Estás en el camino correcto hacia tus metas.",
  "¡Increíble! 🌟 Cada pago es un paso hacia tu estabilidad financiera.",
  "¡Bien hecho! 💯 Tu compromiso con tus finanzas es inspirador."
]

const mensajesExtraPago = [
  "¡WOW! 🏆 Pagaste más de lo necesario. ¡Eres un campeón financiero!",
  "¡IMPRESIONANTE! 🎊 Tu esfuerzo extra acelerará tu libertad financiera.",
  "¡EXTRAORDINARIO! 💎 Ese pago extra marca una gran diferencia.",
  "¡ESPECTACULAR! 🌈 Tu dedicación extra te llevará lejos.",
  "¡SOBRESALIENTE! ⚡ Estás eliminando tu deuda más rápido de lo planeado.",
  "¡EXCEPCIONAL! 🎯 Tu compromiso extra es verdaderamente admirable."
]

export default function Deudas() {
  const { deudas, transacciones, agregarDeuda, actualizarDeuda, eliminarDeuda, totalCuotasDeudas } = useFinanzas()

  const [formData, setFormData] = useState(estadoInicial)
  const [deudaEditando, setDeudaEditando] = useState(null)
  const [procesando, setProcesando] = useState(false)
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' })
  
  // Estados para registro de pagos
  const [modalPagoAbierto, setModalPagoAbierto] = useState(false)
  const [deudaPago, setDeudaPago] = useState(null)
  const [montoPago, setMontoPago] = useState('')

  useEffect(() => {
    if (mensaje.texto) {
      const timeout = setTimeout(() => setMensaje({ tipo: '', texto: '' }), 3500)
      return () => clearTimeout(timeout)
    }
  }, [mensaje])

  const totalDeudaVigente = useMemo(
    () =>
      deudas.reduce(
        (sum, deuda) =>
          sum + Number(deuda.saldo_actual != null ? deuda.saldo_actual : deuda.monto || 0),
        0
      ),
    [deudas]
  )

  const totalMontoOriginal = useMemo(
    () => deudas.reduce((sum, deuda) => sum + Number(deuda.monto || 0), 0),
    [deudas]
  )

  const resetFormulario = () => {
    setFormData(estadoInicial)
    setDeudaEditando(null)
  }

  const manejarCambio = (campo, valor) => {
    const esNumero = ['monto', 'tasa_anual', 'cuota_mensual', 'saldo_actual'].includes(campo)
    setFormData((prev) => ({
      ...prev,
      [campo]: esNumero && valor !== '' ? valor.replace(/[^0-9.,]/g, '').replace(',', '.') : valor
    }))
  }

  const manejarSubmit = async (evento) => {
    evento.preventDefault()
    setProcesando(true)
    setMensaje({ tipo: '', texto: '' })

    const payload = {
      nombre: formData.nombre.trim(),
      monto: formData.monto ? parseFloat(formData.monto) : null,
      tasa_anual: formData.tasa_anual ? parseFloat(formData.tasa_anual) : 0,
      cuota_mensual: formData.cuota_mensual ? parseFloat(formData.cuota_mensual) : null,
      saldo_actual: formData.saldo_actual ? parseFloat(formData.saldo_actual) : null,
      descripcion: formData.descripcion.trim(),
      fecha_registro: formData.fecha_registro || null
    }

    if (!payload.nombre || !payload.monto || !payload.cuota_mensual) {
      setMensaje({ tipo: 'danger', texto: 'Completa al menos nombre, monto y cuota mensual.' })
      setProcesando(false)
      return
    }

    if (!payload.saldo_actual) {
      payload.saldo_actual = payload.monto
    }

    try {
      if (deudaEditando) {
        await actualizarDeuda(deudaEditando.id, payload)
        setMensaje({ tipo: 'success', texto: 'Deuda actualizada correctamente.' })
      } else {
        await agregarDeuda(payload)
        setMensaje({ tipo: 'success', texto: 'Deuda registrada correctamente.' })
      }
      resetFormulario()
    } catch (error) {
      const detalle = error.response?.data?.detalle || error.response?.data?.error || error.message
      setMensaje({
        tipo: 'danger',
        texto: `Ocurrió un error al guardar la deuda. ${detalle}`
      })
    } finally {
      setProcesando(false)
    }
  }

  const manejarEditar = (deuda) => {
    setDeudaEditando(deuda)
    setFormData({
      nombre: deuda.nombre || '',
      monto: deuda.monto != null ? deuda.monto.toString() : '',
      tasa_anual: deuda.tasa_anual != null ? deuda.tasa_anual.toString() : '',
      cuota_mensual: deuda.cuota_mensual != null ? deuda.cuota_mensual.toString() : '',
      saldo_actual:
        deuda.saldo_actual != null
          ? deuda.saldo_actual.toString()
          : deuda.monto != null
          ? deuda.monto.toString()
          : '',
      descripcion: deuda.descripcion || '',
      fecha_registro: deuda.fecha_registro
        ? new Date(deuda.fecha_registro).toISOString().slice(0, 10)
        : ''
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const manejarEliminar = async (deuda) => {
    const confirmar = window.confirm(
      `¿Seguro que deseas eliminar la deuda "${deuda.nombre}"? Esta acción no se puede deshacer.`
    )
    if (!confirmar) return

    try {
      await eliminarDeuda(deuda.id)
      setMensaje({ tipo: 'success', texto: 'Deuda eliminada correctamente.' })
      if (deudaEditando?.id === deuda.id) {
        resetFormulario()
      }
    } catch (error) {
      setMensaje({
        tipo: 'danger',
        texto: 'No se pudo eliminar la deuda. Inténtalo más tarde.'
      })
    }
  }

  const abrirModalPago = (deuda) => {
    setDeudaPago(deuda)
    setMontoPago(deuda.cuota_mensual?.toString() || '')
    setModalPagoAbierto(true)
  }

  const cerrarModalPago = () => {
    setModalPagoAbierto(false)
    setDeudaPago(null)
    setMontoPago('')
  }

  const registrarPago = async () => {
    if (!montoPago || parseFloat(montoPago) <= 0) {
      setMensaje({ tipo: 'danger', texto: 'Ingresa un monto válido para el pago.' })
      return
    }

    const pagoMonto = parseFloat(montoPago)
    const saldoActual = deudaPago.saldo_actual != null ? deudaPago.saldo_actual : deudaPago.monto
    const nuevoSaldo = Math.max(0, saldoActual - pagoMonto)
    
    try {
      setProcesando(true)
      await actualizarDeuda(deudaPago.id, {
        ...deudaPago,
        saldo_actual: nuevoSaldo
      })

      // Determinar el mensaje motivador
      let mensajeMotivador
      const cuotaMensual = parseFloat(deudaPago.cuota_mensual || 0)
      
      if (pagoMonto > cuotaMensual) {
        // Pago extra - mensaje especial
        const indiceAleatorio = Math.floor(Math.random() * mensajesExtraPago.length)
        mensajeMotivador = mensajesExtraPago[indiceAleatorio]
      } else {
        // Pago normal - mensaje motivador
        const indiceAleatorio = Math.floor(Math.random() * mensajesMotivadores.length)
        mensajeMotivador = mensajesMotivadores[indiceAleatorio]
      }

      // Mostrar mensaje de éxito con motivación
      if (nuevoSaldo === 0) {
        setMensaje({ 
          tipo: 'success', 
          texto: `🎊 ¡FELICITACIONES! Has liquidado completamente la deuda "${deudaPago.nombre}". ¡Eres libre de esta deuda! 🎊` 
        })
      } else {
        setMensaje({ 
          tipo: 'success', 
          texto: `${mensajeMotivador} Nuevo saldo: Q${nuevoSaldo.toFixed(2)}` 
        })
      }

      cerrarModalPago()
    } catch (error) {
      setMensaje({
        tipo: 'danger',
        texto: 'No se pudo registrar el pago. Inténtalo más tarde.'
      })
    } finally {
      setProcesando(false)
    }
  }

  return (
    <div className="presupuestos-page">
      <div className="presupuestos-header mb-4">
        <div>
          <h2 className="presupuestos-title">
            <FaMoneyCheckAlt className="me-2" style={{ color: '#3B82F6' }} />
            Deudas
          </h2>
          <p className="presupuestos-subtitle">
            Registra y controla tus compromisos financieros
          </p>
        </div>
        <div className="presupuestos-summary">
          <div className="summary-item">
            <div>
              <span className="summary-label">Cuota mensual total</span>
              <span className="summary-value">Q{totalCuotasDeudas.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>

      {mensaje.texto && (
        <div className={`alert alert-${mensaje.tipo} mt-3`} role="alert">
          {mensaje.texto}
        </div>
      )}

      <div className="form-card mb-4">
        <div className="form-card-header">
          <h5 className="form-card-title">
            {deudaEditando ? (
              <>
                <FaEdit className="me-2" />
                Editar deuda
              </>
            ) : (
              <>
                <FaPlus className="me-2" />
                Registrar nueva deuda
              </>
            )}
          </h5>
          {deudaEditando && (
            <button className="btn btn-link text-danger" onClick={resetFormulario}>
              <FaTimes className="me-2" />
              Cancelar edición
            </button>
          )}
        </div>
        <div className="form-card-body">
          <p className="text-muted mb-3">
            Ingresa los datos principales para llevar control automático de tus pagos.
          </p>

          <form className="row g-3 mt-3" onSubmit={manejarSubmit}>
            <div className="col-md-6">
              <label className="form-label">Nombre o institución</label>
              <input
                type="text"
                className="form-control"
                placeholder="Ej. Tarjeta Banco Azul"
                value={formData.nombre}
                onChange={(e) => manejarCambio('nombre', e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Monto original (Q)</label>
              <input
                type="number"
                className="form-control"
                placeholder="Ej. 12000"
                value={formData.monto}
                onChange={(e) => manejarCambio('monto', e.target.value)}
                min="0"
                step="0.01"
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Saldo actual (Q)</label>
              <input
                type="number"
                className="form-control"
                placeholder="Ej. 4500"
                value={formData.saldo_actual}
                onChange={(e) => manejarCambio('saldo_actual', e.target.value)}
                min="0"
                step="0.01"
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Tasa anual (%)</label>
              <input
                type="number"
                className="form-control"
                placeholder="Ej. 24"
                value={formData.tasa_anual}
                onChange={(e) => manejarCambio('tasa_anual', e.target.value)}
                min="0"
                step="0.01"
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Cuota mensual (Q)</label>
              <input
                type="number"
                className="form-control"
                placeholder="Ej. 1200"
                value={formData.cuota_mensual}
                onChange={(e) => manejarCambio('cuota_mensual', e.target.value)}
                min="0"
                step="0.01"
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Fecha de adquisición (opcional)</label>
              <input
                type="date"
                className="form-control"
                value={formData.fecha_registro}
                onChange={(e) => manejarCambio('fecha_registro', e.target.value)}
              />
              <small className="text-muted d-block mt-1">
                Usa la fecha en que contrataste o refinanciaste la deuda.
              </small>
            </div>
            <div className="col-12">
              <label className="form-label">Notas adicionales</label>
              <textarea
                className="form-control"
                rows="2"
                placeholder="Ej. vence el 15 de cada mes, requiere pago automático"
                value={formData.descripcion}
                onChange={(e) => manejarCambio('descripcion', e.target.value)}
              />
            </div>
            <div className="col-12 d-flex flex-wrap gap-2">
              <button type="submit" className="btn btn-primary d-inline-flex align-items-center gap-2" disabled={procesando}>
                {deudaEditando ? (
                  <>
                    <FaSave />
                    {procesando ? 'Actualizando...' : 'Actualizar deuda'}
                  </>
                ) : (
                  <>
                    <FaPlus />
                    {procesando ? 'Guardando...' : 'Registrar deuda'}
                  </>
                )}
              </button>
              {!deudaEditando && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setFormData(estadoInicial)}
                  disabled={procesando}
                >
                  Limpiar campos
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <div className="table-card">
        <div className="table-card-header">
          <h5 className="table-card-title">Resumen de deudas</h5>
        </div>
        <div className="table-card-body">
          <div className="summary-grid mb-4">
            <div className="summary-card">
              <span>Total adeudado</span>
              <strong>Q{totalMontoOriginal.toFixed(2)}</strong>
            </div>
            <div className="summary-card">
              <span>Saldo vigente</span>
              <strong>Q{totalDeudaVigente.toFixed(2)}</strong>
            </div>
            <div className="summary-card">
              <span>Cuota mensual acumulada</span>
              <strong>Q{totalCuotasDeudas.toFixed(2)}</strong>
            </div>
          </div>

          {deudas.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-striped align-middle">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th className="text-end">Monto original</th>
                    <th className="text-end">Saldo actual</th>
                    <th className="text-end">Tasa anual</th>
                    <th className="text-end">Cuota mensual</th>
                    <th>Inicio</th>
                    <th className="text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {deudas.map((deuda) => (
                    <tr key={deuda.id}>
                      <td>
                        <div className="fw-semibold">{deuda.nombre}</div>
                        {deuda.descripcion && <small className="text-muted d-block">{deuda.descripcion}</small>}
                      </td>
                      <td className="text-end">Q{Number(deuda.monto || 0).toFixed(2)}</td>
                      <td className="text-end">Q{Number(deuda.saldo_actual ?? deuda.monto ?? 0).toFixed(2)}</td>
                      <td className="text-end">{Number(deuda.tasa_anual || 0).toFixed(2)}%</td>
                      <td className="text-end">Q{Number(deuda.cuota_mensual || 0).toFixed(2)}</td>
                      <td>
                        {deuda.fecha_registro
                          ? new Date(deuda.fecha_registro).toLocaleDateString('es-ES')
                          : '—'}
                      </td>
                      <td className="text-center">
                        <div className="d-inline-flex gap-2">
                          <button 
                            className="btn btn-sm btn-outline-success" 
                            onClick={() => abrirModalPago(deuda)}
                            title="Registrar pago"
                          >
                            <FaMoneyBillWave />
                          </button>
                          <button className="btn btn-sm btn-outline-primary" onClick={() => manejarEditar(deuda)}>
                            <FaEdit />
                          </button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => manejarEliminar(deuda)}>
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <p className="text-muted">Aún no has registrado deudas. Usa el formulario superior para empezar.</p>
            </div>
          )}
        </div>
      </div>

      <section className="mt-5">
        <RadiografiaDeudas deudasBase={deudas} transacciones={transacciones} />
      </section>

      {/* Modal para registrar pago */}
      {modalPagoAbierto && (
        <div className="modal-overlay" onClick={cerrarModalPago}>
          <div className="modal-content-pago" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-pago">
              <h5 className="modal-title-pago">
                <FaMoneyBillWave className="me-2" style={{ color: '#10b981' }} />
                Registrar Pago de Deuda
              </h5>
              <button className="btn-close-modal" onClick={cerrarModalPago}>
                <FaTimes />
              </button>
            </div>
            <div className="modal-body-pago">
              <div className="deuda-info mb-4">
                <h6 className="fw-bold">{deudaPago?.nombre}</h6>
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Saldo actual:</span>
                  <span className="fw-semibold">
                    Q{Number(deudaPago?.saldo_actual ?? deudaPago?.monto ?? 0).toFixed(2)}
                  </span>
                </div>
                <div className="d-flex justify-content-between">
                  <span className="text-muted">Cuota mensual:</span>
                  <span className="fw-semibold">
                    Q{Number(deudaPago?.cuota_mensual || 0).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Monto del pago (Q)</label>
                <input
                  type="number"
                  className="form-control"
                  placeholder="Ej. 500"
                  value={montoPago}
                  onChange={(e) => setMontoPago(e.target.value)}
                  min="0"
                  step="0.01"
                  autoFocus
                />
                <small className="text-muted mt-2 d-block">
                  💡 Tip: Pagar más de tu cuota mensual te ayudará a liquidar la deuda más rápido.
                </small>
              </div>

              <div className="modal-actions mt-4">
                <button
                  className="btn btn-success d-flex align-items-center gap-2"
                  onClick={registrarPago}
                  disabled={procesando}
                >
                  <FaMoneyBillWave />
                  {procesando ? 'Procesando...' : 'Registrar Pago'}
                </button>
                <button
                  className="btn btn-outline-secondary"
                  onClick={cerrarModalPago}
                  disabled={procesando}
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

