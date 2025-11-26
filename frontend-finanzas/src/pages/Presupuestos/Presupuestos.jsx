import { useEffect, useState } from 'react'
import API from '../../api/axiosInstance'
import { auth } from '../../firebase'
import { onAuthStateChanged } from 'firebase/auth'
import { getPeriodoActual, formatoMesLargo } from '../../utils/fechas'
import { FaWallet, FaPlus, FaEdit, FaTrash, FaSearch, FaCalendarAlt, FaFilter, FaCheck, FaTimes } from 'react-icons/fa'
import './Presupuestos.css'

export default function Presupuestos() {
  const [presupuestos, setPresupuestos] = useState([])
  const [usuarioId, setUsuarioId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [nuevo, setNuevo] = useState({ monto: '', descripcion: '' })
  const [editando, setEditando] = useState(null)
  const [filtro, setFiltro] = useState({ anio: '', mes: '' })
  const [mostrarFiltro, setMostrarFiltro] = useState(false)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const res = await API.get(`/usuarios/uid/${user.uid}`)
          setUsuarioId(res.data.id)
          await cargarPresupuestos(res.data.id)
        } catch (e) {
          console.error(e)
        } finally {
          setLoading(false)
        }
      } else {
        setLoading(false)
      }
    })
    return () => unsubscribe()
  }, [])

  const cargarPresupuestos = async (uid, periodo = null) => {
    try {
      const params = { usuario_id: uid }
      if (periodo) params.periodo = periodo
      const res = await API.get('/presupuestos', { params })
      setPresupuestos(Array.isArray(res.data) ? res.data : [res.data])
    } catch (e) {
      console.error('Error al cargar presupuestos:', e)
    }
  }

  const crearPresupuesto = async () => {
    if (!nuevo.monto) return alert('Ingresa un monto.')
    try {
      const res = await API.post('/presupuestos', {
        usuario_id: usuarioId,
        monto: Number(nuevo.monto),
        descripcion: nuevo.descripcion || null
      })
      setPresupuestos([res.data, ...presupuestos])
      setNuevo({ monto: '', descripcion: '' })
    } catch (e) {
      if (e.response?.status === 409) {
        alert('Ya existe un presupuesto para este mes.')
      } else {
        console.error(e)
        alert('No se pudo crear el presupuesto.')
      }
    }
  }

  const actualizarPresupuesto = async (id) => {
    try {
      const res = await API.put(`/presupuestos/${id}`, {
        monto: Number(editando.monto),
        descripcion: editando.descripcion || null
      })
      setPresupuestos(presupuestos.map((p) => (p.id === id ? res.data : p)))
      setEditando(null)
    } catch (e) {
      console.error(e)
      alert('No se pudo actualizar.')
    }
  }

  const eliminarPresupuesto = async (id) => {
    if (!confirm('¿Eliminar este presupuesto?')) return
    try {
      await API.delete(`/presupuestos/${id}`)
      setPresupuestos(presupuestos.filter((p) => p.id !== id))
    } catch (e) {
      console.error(e)
      alert('No se pudo eliminar.')
    }
  }

  const buscarPresupuestos = async () => {
    if (!filtro.anio) return alert('Ingrese un año válido.')
    if (!filtro.mes) return alert('Seleccione un mes.')

    const periodo = `${filtro.anio}-${String(filtro.mes).padStart(2, '0')}`
    await cargarPresupuestos(usuarioId, periodo)
  }

  const limpiarFiltro = async () => {
    setFiltro({ anio: '', mes: '' })
    await cargarPresupuestos(usuarioId)
    setMostrarFiltro(false)
  }

  const formatoQuetzal = (valor) => {
    if (!valor) return 'Q0.00'
    return `Q${Number(valor).toLocaleString('es-GT', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`
  }

  const totalPresupuestos = presupuestos.reduce((sum, p) => sum + Number(p.monto), 0)

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visualmente-hidden">Cargando...</span>
        </div>
      </div>
    )
  }

  const periodoActual = getPeriodoActual()

  return (
    <div className="presupuestos-page">
        <div className="presupuestos-header mb-4">
          <div>
            <h2 className="presupuestos-title">
              <FaWallet className="me-2" style={{ color: '#3B82F6' }} />
              Presupuestos
            </h2>
            <p className="presupuestos-subtitle">Gestiona tus presupuestos mensuales</p>
          </div>
          <div className="presupuestos-summary">
            <div className="summary-item">
              <div>
                <span className="summary-label">Total Presupuestos</span>
                <span className="summary-value">{formatoQuetzal(totalPresupuestos)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="form-card mb-4">
          <div className="form-card-header">
            <h5 className="form-card-title">
              <FaPlus className="me-2" />
              Nuevo Presupuesto - {formatoMesLargo(periodoActual)}
            </h5>
          </div>
          <div className="form-card-body">
            <div className="row g-3">
              <div className="col-md-5">
                <label className="form-label">Monto</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="0.00"
                  value={nuevo.monto}
                  onChange={(e) => setNuevo({ ...nuevo, monto: e.target.value })}
                  min="0"
                  step="0.01"
                />
                {nuevo.monto && <div className="monto-preview">{formatoQuetzal(nuevo.monto)}</div>}
              </div>
              <div className="col-md-5">
                <label className="form-label">Descripción (opcional)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ej: Gasto mensual octubre"
                  value={nuevo.descripcion}
                  onChange={(e) => setNuevo({ ...nuevo, descripcion: e.target.value })}
                />
              </div>
              <div className="col-md-2 d-flex align-items-end">
                <button className="btn-submit btn-primary w-100" onClick={crearPresupuesto}>
                  <FaPlus className="me-2" />
                  Crear
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="filter-card mb-4">
          <div className="filter-header" onClick={() => setMostrarFiltro(!mostrarFiltro)}>
            <div className="d-flex align-items-center">
              <FaFilter className="me-2" />
              <span className="filter-title">Buscar Presupuesto</span>
            </div>
            <button className="btn-filter-toggle">{mostrarFiltro ? <FaTimes /> : <FaSearch />}</button>
          </div>
          {mostrarFiltro && (
            <div className="filter-body">
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label">Año</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="Ej: 2025"
                    value={filtro.anio}
                    onChange={(e) => setFiltro({ ...filtro, anio: e.target.value })}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Mes</label>
                  <select
                    className="form-select"
                    value={filtro.mes}
                    onChange={(e) => setFiltro({ ...filtro, mes: e.target.value })}
                  >
                    <option value="">Selecciona un mes</option>
                    {[
                      'enero',
                      'febrero',
                      'marzo',
                      'abril',
                      'mayo',
                      'junio',
                      'julio',
                      'agosto',
                      'septiembre',
                      'octubre',
                      'noviembre',
                      'diciembre'
                    ].map((m, i) => (
                      <option key={i + 1} value={i + 1}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-4 d-flex align-items-end gap-2">
                  <button className="btn btn-primary flex-grow-1" onClick={buscarPresupuestos}>
                    <FaSearch className="me-2" /> Buscar
                  </button>
                  <button className="btn btn-outline-secondary" onClick={limpiarFiltro}>
                    Limpiar
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="table-card">
          <div className="table-card-header">
            <h5 className="table-card-title">Historial de Presupuestos</h5>
            <div className="d-flex align-items-center gap-2">
              <FaCalendarAlt className="text-muted" />
              <span className="text-muted small">{formatoMesLargo(periodoActual)}</span>
            </div>
          </div>
          <div className="table-card-body">
            {presupuestos.length > 0 ? (
              <div className="table-responsive">
                <table className="presupuestos-table">
                  <thead>
                    <tr>
                      <th>Descripción</th>
                      <th className="text-end">Monto</th>
                      <th className="text-center">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {presupuestos.map((p) => (
                      <tr key={p.id}>
                        <td>
                          {editando?.id === p.id ? (
                            <input
                              type="text"
                              className="form-input"
                              value={editando.descripcion ?? ''}
                              onChange={(e) => setEditando({ ...editando, descripcion: e.target.value })}
                            />
                          ) : (
                            <span className="fw-semibold text-dark">{p.descripcion || 'Sin descripción'}</span>
                          )}
                        </td>
                        <td className="text-end align-middle">
                          {editando?.id === p.id ? (
                            <input
                              type="number"
                              className="form-input text-end"
                              value={editando.monto}
                              onChange={(e) => setEditando({ ...editando, monto: e.target.value })}
                              min="0"
                              step="0.01"
                            />
                          ) : (
                            <span className={`fw-bold ${Number(p.monto) >= 0 ? 'amount-positive' : 'amount-negative'}`}>
                              {formatoQuetzal(p.monto)}
                            </span>
                          )}
                        </td>
                        <td className="text-center align-middle">
                          {editando?.id === p.id ? (
                            <div className="action-buttons">
                              <button className="btn-action btn-save" onClick={() => actualizarPresupuesto(p.id)} title="Guardar">
                                <FaCheck />
                              </button>
                              <button className="btn-action btn-cancel-action" onClick={() => setEditando(null)} title="Cancelar">
                                <FaTimes />
                              </button>
                            </div>
                          ) : (
                            <div className="action-buttons">
                              <button className="btn-action btn-edit" onClick={() => setEditando(p)} title="Editar">
                                <FaEdit />
                              </button>
                              <button className="btn-action btn-delete" onClick={() => eliminarPresupuesto(p.id)} title="Eliminar">
                                <FaTrash />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">
                <p className="text-muted">No hay presupuestos registrados</p>
              </div>
            )}
          </div>
        </div>
    </div>
  )
}

