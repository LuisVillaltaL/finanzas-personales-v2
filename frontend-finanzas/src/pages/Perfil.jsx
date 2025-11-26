// src/pages/Perfil.jsx
import { useState, useEffect, useContext } from 'react'
import { FinanzasContext } from '../context/FinanzasContext'
import { FaUser, FaPhone, FaMapMarkerAlt, FaBriefcase, FaCalendarAlt, FaVenusMars, FaCamera, FaSave, FaEdit, FaSpinner } from 'react-icons/fa'
import API from '../api/axiosInstance'

export default function Perfil() {
  const { usuarioDB, perfil, cargarPerfil, crearPerfil, actualizarPerfil, actualizarUsuario } = useContext(FinanzasContext)
  const [modoEdicion, setModoEdicion] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [subiendoFoto, setSubiendoFoto] = useState(false)
  const [mensaje, setMensaje] = useState(null)
  const [archivoFoto, setArchivoFoto] = useState(null)
  const [vistaPrevia, setVistaPrevia] = useState(null)
  
  const [formData, setFormData] = useState({
    nombre: '',
    telefono: '',
    direccion: '',
    fecha_nacimiento: '',
    ocupacion: '',
    genero: '',
    foto_perfil_url: ''
  })

  useEffect(() => {
    // Cargar nombre del usuario
    let fechaFormateada = ''
    if (perfil?.fecha_nacimiento) {
      const fecha = new Date(perfil.fecha_nacimiento)
      if (!isNaN(fecha.getTime())) {
        fechaFormateada = fecha.toISOString().split('T')[0]
      }
    }
    
    setFormData({
      nombre: usuarioDB?.nombre || '',
      telefono: perfil?.telefono || '',
      direccion: perfil?.direccion || '',
      fecha_nacimiento: fechaFormateada,
      ocupacion: perfil?.ocupacion || '',
      genero: perfil?.genero || '',
      foto_perfil_url: perfil?.foto_perfil_url || ''
    })
  }, [perfil, usuarioDB])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleFotoChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      // Validar que sea una imagen
      if (!file.type.startsWith('image/')) {
        setMensaje({ tipo: 'danger', texto: '✗ Por favor selecciona un archivo de imagen' })
        return
      }
      
      // Validar tamaño (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setMensaje({ tipo: 'danger', texto: '✗ La imagen debe ser menor a 5MB' })
        return
      }
      
      setArchivoFoto(file)
      
      // Crear vista previa
      const reader = new FileReader()
      reader.onloadend = () => {
        setVistaPrevia(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const subirFoto = async () => {
    if (!archivoFoto) return null
    
    setSubiendoFoto(true)
    try {
      const formDataFoto = new FormData()
      formDataFoto.append('foto', archivoFoto)
      
      const res = await API.post('/uploads/foto-perfil', formDataFoto, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      
      return res.data.url
    } catch (error) {
      console.error('Error al subir foto:', error)
      throw new Error('Error al subir la foto')
    } finally {
      setSubiendoFoto(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setCargando(true)
    setMensaje(null)
    
    try {
      // Actualizar el nombre del usuario (tabla usuarios)
      if (formData.nombre !== usuarioDB?.nombre) {
        await actualizarUsuario({
          nombre: formData.nombre || 'Usuario',
          correo: usuarioDB.correo
        })
      }

      // Subir foto si hay una nueva
      let fotoUrl = formData.foto_perfil_url
      if (archivoFoto) {
        fotoUrl = await subirFoto()
      }

      // Preparar datos para perfil (tabla perfil_usuarios)
      const datosPerfilParaEnviar = {
        telefono: formData.telefono || null,
        direccion: formData.direccion || null,
        fecha_nacimiento: formData.fecha_nacimiento && formData.fecha_nacimiento.trim() !== '' 
          ? formData.fecha_nacimiento 
          : null,
        ocupacion: formData.ocupacion || null,
        genero: formData.genero || null,
        foto_perfil_url: fotoUrl || null
      }
      
      if (perfil) {
        // Actualizar perfil existente
        await actualizarPerfil(datosPerfilParaEnviar)
      } else {
        // Crear nuevo perfil
        await crearPerfil(datosPerfilParaEnviar)
      }
      
      setMensaje({ tipo: 'success', texto: '✓ Perfil actualizado correctamente' })
      setModoEdicion(false)
      setArchivoFoto(null)
      setVistaPrevia(null)
      
      // Recargar perfil
      if (usuarioDB?.id) {
        await cargarPerfil(usuarioDB.id)
      }
    } catch (error) {
      console.error('Error al guardar perfil:', error)
      setMensaje({ tipo: 'danger', texto: '✗ Error al guardar el perfil' })
    } finally {
      setCargando(false)
      // Auto-ocultar mensaje después de 3 segundos
      setTimeout(() => setMensaje(null), 3000)
    }
  }

  const handleCancelar = () => {
    // Formatear fecha_nacimiento para el input type="date" (YYYY-MM-DD)
    let fechaFormateada = ''
    if (perfil?.fecha_nacimiento) {
      const fecha = new Date(perfil.fecha_nacimiento)
      if (!isNaN(fecha.getTime())) {
        fechaFormateada = fecha.toISOString().split('T')[0]
      }
    }
    
    setFormData({
      nombre: usuarioDB?.nombre || '',
      telefono: perfil?.telefono || '',
      direccion: perfil?.direccion || '',
      fecha_nacimiento: fechaFormateada,
      ocupacion: perfil?.ocupacion || '',
      genero: perfil?.genero || '',
      foto_perfil_url: perfil?.foto_perfil_url || ''
    })
    setArchivoFoto(null)
    setVistaPrevia(null)
    setModoEdicion(false)
    setMensaje(null)
  }

  return (
    <div className="container-fluid" style={{ padding: '2rem 2.5rem', maxWidth: '1920px', margin: '0 auto' }}>
        <div className="row mb-4">
          <div className="col">
            <h2 className="mb-2">
              <FaUser className="me-2 text-primary" />
              Perfil de Usuario
            </h2>
            <p className="text-muted">
              {perfil ? 'Administra tu información personal' : 'Completa tu perfil para personalizar tu experiencia'}
            </p>
          </div>
        </div>

        {mensaje && (
          <div className={`alert alert-${mensaje.tipo} alert-dismissible fade show`} role="alert">
            {mensaje.texto}
            <button 
              type="button" 
              className="btn-close" 
              onClick={() => setMensaje(null)}
              aria-label="Close"
            ></button>
          </div>
        )}

        <div className="row">
          {/* Columna de información del usuario (Firebase) */}
          <div className="col-md-4 mb-4">
            <div className="card shadow-sm h-100">
              <div className="card-body text-center">
                <div className="mb-3 position-relative">
                  {(vistaPrevia || formData.foto_perfil_url) ? (
                    <img 
                      src={vistaPrevia || `http://localhost:4000${formData.foto_perfil_url}`} 
                      alt="Foto de perfil" 
                      className="rounded-circle"
                      style={{ width: '150px', height: '150px', objectFit: 'cover' }}
                    />
                  ) : (
                    <div 
                      className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center mx-auto"
                      style={{ width: '150px', height: '150px', fontSize: '3rem' }}
                    >
                      <FaUser />
                    </div>
                  )}
                  {modoEdicion && (
                    <div className="mt-3">
                      <label htmlFor="foto-input" className="btn btn-sm btn-outline-primary" style={{ cursor: 'pointer' }}>
                        <FaCamera className="me-2" />
                        {formData.foto_perfil_url || vistaPrevia ? 'Cambiar foto' : 'Subir foto'}
                      </label>
                      <input
                        id="foto-input"
                        type="file"
                        accept="image/*"
                        onChange={handleFotoChange}
                        style={{ display: 'none' }}
                      />
                      {subiendoFoto && (
                        <div className="mt-2">
                          <FaSpinner className="fa-spin text-primary" />
                          <small className="text-muted ms-2">Subiendo...</small>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <h4 className="mb-1">{usuarioDB?.nombre || 'Usuario'}</h4>
                <p className="text-muted mb-3">{usuarioDB?.correo}</p>
                <div className="text-start">
                  <p className="mb-2">
                    <small className="text-muted">Miembro desde:</small><br />
                    <strong>{usuarioDB?.creado_en ? new Date(usuarioDB.creado_en).toLocaleDateString('es-ES', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    }) : 'N/A'}</strong>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Columna del formulario de perfil */}
          <div className="col-md-8">
            <div className="card shadow-sm">
              <div className="card-header bg-white d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Información Personal</h5>
                {!modoEdicion && (
                  <button 
                    className="btn btn-primary btn-sm"
                    onClick={() => setModoEdicion(true)}
                  >
                    <FaEdit className="me-2" />
                    {perfil ? 'Editar' : 'Agregar Información'}
                  </button>
                )}
              </div>
              <div className="card-body">
                <form onSubmit={handleSubmit}>
                  <div className="row g-3">
                    {/* Nombre */}
                    <div className="col-12">
                      <label className="form-label">
                        <FaUser className="me-2 text-primary" />
                        Nombre completo
                      </label>
                      <input
                        type="text"
                        name="nombre"
                        className="form-control"
                        value={formData.nombre}
                        onChange={handleChange}
                        disabled={!modoEdicion}
                        placeholder="Ej: Juan Pérez"
                        required
                      />
                      <small className="text-muted">
                        Este nombre se mostrará en tu dashboard y perfil
                      </small>
                    </div>

                    {/* Teléfono */}
                    <div className="col-md-6">
                      <label className="form-label">
                        <FaPhone className="me-2 text-primary" />
                        Teléfono
                      </label>
                      <input
                        type="tel"
                        name="telefono"
                        className="form-control"
                        value={formData.telefono}
                        onChange={handleChange}
                        disabled={!modoEdicion}
                        placeholder="Ej: +57 300 123 4567"
                      />
                    </div>

                    {/* Fecha de nacimiento */}
                    <div className="col-md-6">
                      <label className="form-label">
                        <FaCalendarAlt className="me-2 text-primary" />
                        Fecha de Nacimiento
                      </label>
                      <input
                        type="date"
                        name="fecha_nacimiento"
                        className="form-control"
                        value={formData.fecha_nacimiento}
                        onChange={handleChange}
                        disabled={!modoEdicion}
                      />
                    </div>

                    {/* Dirección */}
                    <div className="col-12">
                      <label className="form-label">
                        <FaMapMarkerAlt className="me-2 text-primary" />
                        Dirección
                      </label>
                      <input
                        type="text"
                        name="direccion"
                        className="form-control"
                        value={formData.direccion}
                        onChange={handleChange}
                        disabled={!modoEdicion}
                        placeholder="Ej: Calle 123 #45-67, Bogotá"
                      />
                    </div>

                    {/* Ocupación */}
                    <div className="col-md-6">
                      <label className="form-label">
                        <FaBriefcase className="me-2 text-primary" />
                        Ocupación
                      </label>
                      <input
                        type="text"
                        name="ocupacion"
                        className="form-control"
                        value={formData.ocupacion}
                        onChange={handleChange}
                        disabled={!modoEdicion}
                        placeholder="Ej: Ingeniero de Software"
                      />
                    </div>

                    {/* Género */}
                    <div className="col-md-6">
                      <label className="form-label">
                        <FaVenusMars className="me-2 text-primary" />
                        Género
                      </label>
                      <select
                        name="genero"
                        className="form-select"
                        value={formData.genero}
                        onChange={handleChange}
                        disabled={!modoEdicion}
                      >
                        <option value="">Seleccionar...</option>
                        <option value="masculino">Masculino</option>
                        <option value="femenino">Femenino</option>
                        <option value="otro">Otro</option>
                        <option value="prefiero_no_decir">Prefiero no decir</option>
                      </select>
                    </div>

                    {/* Botones de acción */}
                    {modoEdicion && (
                      <div className="col-12">
                        <hr className="my-3" />
                        <div className="d-flex gap-2 justify-content-end">
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={handleCancelar}
                            disabled={cargando}
                          >
                            Cancelar
                          </button>
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={cargando}
                          >
                            <FaSave className="me-2" />
                            {cargando ? 'Guardando...' : 'Guardar Cambios'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </form>

                {/* Mostrar datos cuando no está en edición */}
                {!modoEdicion && !perfil && (
                  <div className="text-center py-4">
                    <p className="text-muted">No has completado tu perfil aún.</p>
                    <button 
                      className="btn btn-primary"
                      onClick={() => setModoEdicion(true)}
                    >
                      <FaEdit className="me-2" />
                      Completar Perfil
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
    </div>
  )
}
