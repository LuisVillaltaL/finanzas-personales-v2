import { useState } from 'react'
import { useFinanzas } from '../../hooks/useFinanzas'
import TransaccionForm from '../../components/TransaccionForm/TransaccionForm'
import { FaReceipt, FaArrowDown, FaArrowUp, FaCalendarAlt, FaEdit, FaTrash, FaFilter } from 'react-icons/fa'
import './Transacciones.css'

export default function TransaccionesPage() {
  const { transacciones, eliminarTransaccion, loading } = useFinanzas()

  const [modoEdicion, setModoEdicion] = useState(false)
  const [transaccionEditando, setTransaccionEditando] = useState(null)
  const [filtro, setFiltro] = useState(null)

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    )
  }

  const transaccionesFiltradas = filtro ? transacciones.filter((t) => t.tipo === filtro) : transacciones

  // Calcular totales SIN filtro para el header
  const ingresosTotales = transacciones.filter((t) => t.tipo === 'ingreso').reduce((sum, t) => sum + Number(t.monto), 0)
  const egresosTotales = transacciones.filter((t) => t.tipo === 'egreso').reduce((sum, t) => sum + Number(t.monto), 0)
  
  // Calcular totales CON filtro para el resumen
  const ingresos = transaccionesFiltradas.filter((t) => t.tipo === 'ingreso').reduce((sum, t) => sum + Number(t.monto), 0)
  const egresos = transaccionesFiltradas.filter((t) => t.tipo === 'egreso').reduce((sum, t) => sum + Number(t.monto), 0)

  return (
    <div className="transacciones-page">
        <div className="transacciones-header mb-4">
          <div>
            <h2 className="transacciones-title">
              <FaReceipt className="me-2" style={{ color: '#3B82F6' }} />
              Transacciones
            </h2>
            <p className="transacciones-subtitle">Gestiona tus ingresos y egresos</p>
          </div>
          <div className="d-flex gap-3 align-items-center flex-wrap">
            <div className="transacciones-summary">
              <div className="summary-item summary-ingreso">
                <div>
                  <span className="summary-label">Total ingresos</span>
                  <span className="summary-value">
                    Q{ingresosTotales.toLocaleString('es-GT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
                <FaArrowDown className="summary-icon" />
              </div>
              <div className="summary-item summary-egreso">
                <div>
                  <span className="summary-label">Total egresos</span>
                  <span className="summary-value">
                    Q{egresosTotales.toLocaleString('es-GT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
                <FaArrowUp className="summary-icon" />
              </div>
            </div>
            <div className="filter-buttons">
              <button
                className={`btn btn-sm ${filtro === null ? 'btn-primary' : 'btn-outline-secondary'}`}
                onClick={() => setFiltro(null)}
              >
                Todas
              </button>
              <button
                className={`btn btn-sm ${filtro === 'ingreso' ? 'btn-success' : 'btn-outline-success'}`}
                onClick={() => setFiltro('ingreso')}
              >
                <FaArrowDown className="me-1" />
                Ingresos
              </button>
              <button
                className={`btn btn-sm ${filtro === 'egreso' ? 'btn-danger' : 'btn-outline-danger'}`}
                onClick={() => setFiltro('egreso')}
              >
                <FaArrowUp className="me-1" />
                Egresos
              </button>
            </div>
          </div>
        </div>

        <div className="row g-4 align-items-start">
          <div className="col-lg-5">
            <TransaccionForm
              modoEdicion={modoEdicion}
              transaccionEditando={transaccionEditando}
              setModoEdicion={setModoEdicion}
              setTransaccionEditando={setTransaccionEditando}
            />
          </div>

          <div className="col-lg-7">
            <div className="table-card">
              <div className="table-card-header">
                <div>
                  <h5 className="table-card-title">Historial de transacciones</h5>
                  <small className="text-muted">
                    {transaccionesFiltradas.length} {transaccionesFiltradas.length === 1 ? 'transacción' : 'transacciones'}
                    {filtro && ` (${filtro === 'ingreso' ? 'Ingresos' : 'Egresos'})`}
                  </small>
                </div>
                <div className="d-flex align-items-center gap-2 text-muted">
                  <FaCalendarAlt />
                  <span className="small">Últimas registradas</span>
                </div>
              </div>
              <div className="table-card-body">
                {transaccionesFiltradas.length > 0 ? (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle">
                      <thead>
                        <tr>
                          <th>Descripción</th>
                          <th className="text-center">Tipo</th>
                          <th className="text-end">Monto</th>
                          <th className="text-center">Fecha</th>
                          <th className="text-center">Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {transaccionesFiltradas.map((t) => (
                          <tr key={t.id}>
                            <td>
                              <div className="fw-semibold">{t.descripcion}</div>
                              {t.categoria_nombre && <small className="text-muted">{t.categoria_nombre}</small>}
                            </td>
                            <td className="text-center">
                              <span className={`badge badge-${t.tipo}`}>
                                {t.tipo === 'ingreso' ? 'Ingreso' : 'Egreso'}
                              </span>
                            </td>
                            <td className="text-end">
                              Q{Number(t.monto).toLocaleString('es-GT', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2
                              })}
                            </td>
                            <td className="text-center">
                              {t.fecha ? new Date(t.fecha).toLocaleDateString('es-GT') : '—'}
                            </td>
                            <td className="text-center">
                              <div className="d-inline-flex gap-2">
                                <button
                                  className="btn btn-sm btn-outline-primary"
                                  onClick={() => {
                                    setModoEdicion(true)
                                    setTransaccionEditando(t)
                                  }}
                                >
                                  <FaEdit />
                                </button>
                                <button
                                  className="btn btn-sm btn-outline-danger"
                                  onClick={() => eliminarTransaccion(t.id)}
                                >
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
                    <p className="text-muted">No hay transacciones registradas con el filtro actual.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
    </div>
  )
}
