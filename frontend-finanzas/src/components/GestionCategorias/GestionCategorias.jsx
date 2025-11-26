import { useState } from 'react'
import { useFinanzas } from '../../hooks/useFinanzas'
import API from '../../api/axiosInstance'
import { FaListUl, FaPlus, FaEdit, FaTrash, FaTimes, FaCheck, FaThList, FaArrowDown, FaArrowUp } from 'react-icons/fa'
import './GestionCategorias.css'

export default function GestionCategorias() {
  const { categorias, cargarCategorias } = useFinanzas()
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [categoriaEditando, setCategoriaEditando] = useState(null)
  const [formulario, setFormulario] = useState({
    nombre: '',
    tipo: 'egreso'
  })
  const [procesando, setProcesando] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formulario.nombre.trim()) {
      alert('El nombre de la categoría es obligatorio')
      return
    }

    setProcesando(true)
    try {
      if (categoriaEditando) {
        // Actualizar categoría existente
        await API.put(`/categorias/${categoriaEditando.id}`, formulario)
        alert('Categoría actualizada correctamente')
      } else {
        // Crear nueva categoría
        await API.post('/categorias', formulario)
        alert('Categoría creada correctamente')
      }
      
      // Recargar categorías
      await cargarCategorias()
      limpiarFormulario()
    } catch (error) {
      console.error('Error al guardar categoría:', error)
      alert('Error al guardar la categoría')
    } finally {
      setProcesando(false)
    }
  }

  const handleEditar = (categoria) => {
    setCategoriaEditando(categoria)
    setFormulario({
      nombre: categoria.nombre,
      tipo: categoria.tipo
    })
    setMostrarFormulario(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleEliminar = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar esta categoría?')) {
      try {
        await API.delete(`/categorias/${id}`)
        await cargarCategorias()
        alert('Categoría eliminada correctamente')
      } catch (error) {
        console.error('Error al eliminar categoría:', error)
        alert('Error al eliminar la categoría')
      }
    }
  }

  const limpiarFormulario = () => {
    setFormulario({ nombre: '', tipo: 'egreso' })
    setCategoriaEditando(null)
    setMostrarFormulario(false)
  }

  const crearCategoriasBasicas = async () => {
    if (window.confirm('¿Crear categorías básicas? Esto agregará las categorías más comunes.')) {
      const categoriasBasicas = [
        // Ingresos
        { nombre: 'Salario', tipo: 'ingreso' },
        { nombre: 'Freelance', tipo: 'ingreso' },
        { nombre: 'Inversiones', tipo: 'ingreso' },
        { nombre: 'Ventas', tipo: 'ingreso' },
        // Egresos
        { nombre: 'Alimentación', tipo: 'egreso' },
        { nombre: 'Transporte', tipo: 'egreso' },
        { nombre: 'Vivienda', tipo: 'egreso' },
        { nombre: 'Entretenimiento', tipo: 'egreso' },
        { nombre: 'Salud', tipo: 'egreso' },
        { nombre: 'Educación', tipo: 'egreso' },
        { nombre: 'Servicios', tipo: 'egreso' },
        { nombre: 'Compras', tipo: 'egreso' }
      ]

      setProcesando(true)
      try {
        for (const categoria of categoriasBasicas) {
          await API.post('/categorias', categoria)
        }
        await cargarCategorias()
        alert('Categorías básicas creadas correctamente')
      } catch (error) {
        console.error('Error al crear categorías básicas:', error)
        alert('Error al crear las categorías básicas')
      } finally {
        setProcesando(false)
      }
    }
  }

  // Agrupar categorías por tipo
  const categoriasIngresos = categorias.filter(c => c.tipo === 'ingreso')
  const categoriasEgresos = categorias.filter(c => c.tipo === 'egreso')

  return (
    <div className="categorias-page">
      {/* Header */}
      <div className="categorias-header">
        <div>
          <h2 className="categorias-title">
            <FaListUl className="me-2" style={{ color: '#3B82F6' }} />
            Categorías
          </h2>
          <p className="categorias-subtitle">
            Organiza tus transacciones con categorías personalizadas
          </p>
        </div>
        <div className="categorias-actions">
          <button
            className="btn btn-success btn-sm"
            onClick={crearCategoriasBasicas}
            disabled={procesando}
            title="Crear categorías básicas comunes"
            style={{ borderRadius: '20px', fontWeight: '600', fontSize: '0.8125rem', padding: '0.4rem 0.9rem' }}
          >
            <FaThList className="me-1" />
            Categorías Básicas
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => {
              if (mostrarFormulario) {
                limpiarFormulario()
              } else {
                setMostrarFormulario(true)
              }
            }}
            style={{ borderRadius: '20px', fontWeight: '600', fontSize: '0.8125rem', padding: '0.4rem 0.9rem' }}
          >
            {mostrarFormulario ? (
              <>
                <FaTimes className="me-1" />
                Cancelar
              </>
            ) : (
              <>
                <FaPlus className="me-1" />
                Nueva Categoría
              </>
            )}
          </button>
        </div>
      </div>

      {/* Formulario para crear/editar categorías */}
      {mostrarFormulario && (
        <div className="form-card">
          <div className="form-card-header">
            <h5 className="form-card-title">
              {categoriaEditando ? (
                <>
                  <FaEdit className="me-2" />
                  Editar Categoría
                </>
              ) : (
                <>
                  <FaPlus className="me-2" />
                  Nueva Categoría
                </>
              )}
            </h5>
            {categoriaEditando && (
              <button 
                className="btn btn-link text-danger" 
                onClick={limpiarFormulario}
                style={{ textDecoration: 'none', fontWeight: '500' }}
              >
                <FaTimes className="me-2" />
                Cancelar edición
              </button>
            )}
          </div>
          <div className="form-card-body">
            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-semibold">Nombre de la Categoría</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Ej: Alimentación, Transporte, Netflix..."
                  value={formulario.nombre}
                  onChange={(e) => setFormulario({ ...formulario, nombre: e.target.value })}
                  required
                  autoFocus
                />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-semibold">Tipo</label>
                <select
                  className="form-select"
                  value={formulario.tipo}
                  onChange={(e) => setFormulario({ ...formulario, tipo: e.target.value })}
                >
                  <option value="egreso">Egreso</option>
                  <option value="ingreso">Ingreso</option>
                </select>
              </div>
              <div className="col-md-3 d-flex align-items-end">
                <button
                  type="submit"
                  className="btn btn-success w-100 d-flex align-items-center justify-content-center gap-2"
                  disabled={procesando}
                >
                  <FaCheck />
                  {categoriaEditando ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lista de categorías en grid */}
      <div className="categorias-grid">
        {/* Categorías de Ingresos */}
        <div className="categoria-section">
          <div className="categoria-section-header ingresos">
            <FaArrowDown style={{ fontSize: '1rem' }} />
            <h6>Categorías de Ingresos</h6>
          </div>
          <div className="categoria-section-body">
            {categoriasIngresos.length > 0 ? (
              <>
                {categoriasIngresos.map(categoria => (
                  <div key={categoria.id} className="categoria-item ingreso">
                    <span className="categoria-item-nombre">{categoria.nombre}</span>
                    <div className="categoria-item-actions">
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => handleEditar(categoria)}
                        title="Editar"
                      >
                        <FaEdit />
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleEliminar(categoria.id)}
                        title="Eliminar"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <div className="empty-state">
                <p className="text-muted">No hay categorías de ingresos</p>
              </div>
            )}
          </div>
        </div>

        {/* Categorías de Egresos */}
        <div className="categoria-section">
          <div className="categoria-section-header egresos">
            <FaArrowUp style={{ fontSize: '1rem' }} />
            <h6>Categorías de Egresos</h6>
          </div>
          <div className="categoria-section-body">
            {categoriasEgresos.length > 0 ? (
              <>
                {categoriasEgresos.map(categoria => (
                  <div key={categoria.id} className="categoria-item egreso">
                    <span className="categoria-item-nombre">{categoria.nombre}</span>
                    <div className="categoria-item-actions">
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => handleEditar(categoria)}
                        title="Editar"
                      >
                        <FaEdit />
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleEliminar(categoria.id)}
                        title="Eliminar"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                ))}
              </>
            ) : (
              <div className="empty-state">
                <p className="text-muted">No hay categorías de egresos</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

