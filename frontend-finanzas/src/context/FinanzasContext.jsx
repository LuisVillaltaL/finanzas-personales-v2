// src/context/FinanzasContext.jsx
import { createContext, useEffect, useMemo, useState } from 'react'
import API from '../api/axiosInstance'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../firebase'

export const FinanzasContext = createContext()

export const FinanzasProvider = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState(null)
  const [usuarioDB, setUsuarioDB] = useState(null)
  const [transacciones, setTransacciones] = useState([])
  const [categorias, setCategorias] = useState([])
  const [deudas, setDeudas] = useState([])
  const [perfil, setPerfil] = useState(null)
  const [loading, setLoading] = useState(true)

  // -----------------------------
  // Autenticación con Firebase
  // -----------------------------
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setFirebaseUser(user)
        await sincronizarUsuario(user)
      } else {
        setFirebaseUser(null)
        setUsuarioDB(null)
        setTransacciones([])
      }
      setLoading(false)
    })
    return () => unsub()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // -----------------------------
  // Sincronización con backend
  // -----------------------------
  const sincronizarUsuario = async (firebaseUser) => {
    try {
      const res = await API.post('/usuarios', {
        uid_firebase: firebaseUser.uid,
        nombre: firebaseUser.displayName || 'Usuario',
        correo: firebaseUser.email,
      })
      const userDB = res.data.usuario || res.data
      setUsuarioDB(userDB)
      await Promise.all([
        cargarTransacciones(userDB.id),
        cargarCategorias(),
        cargarPerfil(userDB.id),
        cargarDeudas(userDB.id)
      ])
    } catch (err) {
      console.error('Error sincronizando usuario:', err)
    }
  }

  const cargarTransacciones = async (idUsuario) => {
    const res = await API.get(`/transacciones/usuario/${idUsuario}`)
    setTransacciones(res.data)
  }

  const cargarDeudas = async (idUsuario) => {
    const res = await API.get(`/deudas/usuario/${idUsuario}`)
    setDeudas(res.data)
  }

  const cargarCategorias = async () => {
    const res = await API.get('/categorias')
    setCategorias(res.data)
  }

  const agregarTransaccion = async (nueva) => {
    try {
      await API.post('/transacciones', { ...nueva, usuario_id: usuarioDB.id })
      await cargarTransacciones(usuarioDB.id)
    } catch (err) {
      console.error('Error al agregar transacción:', err)
    }
  }

  const actualizarTransaccion = async (id, datosActualizados) => {
    try {
      await API.put(`/transacciones/${id}`, datosActualizados)
      await cargarTransacciones(usuarioDB.id)
    } catch (err) {
      console.error('Error al actualizar transacción:', err)
    }
  }

  const eliminarTransaccion = async (id) => {
    try {
      await API.delete(`/transacciones/${id}`)
      await cargarTransacciones(usuarioDB.id)
    } catch (err) {
      console.error('Error al eliminar transacción:', err)
    }
  }

  const agregarDeuda = async (nueva) => {
    try {
      if (!usuarioDB?.id) {
        throw new Error('Usuario no sincronizado')
      }
      await API.post('/deudas', { ...nueva, usuario_id: Number(usuarioDB.id) })
      await cargarDeudas(usuarioDB.id)
    } catch (err) {
      console.error('Error al registrar deuda:', err)
      throw err
    }
  }

  const actualizarDeuda = async (id, datosActualizados) => {
    try {
      await API.put(`/deudas/${id}`, datosActualizados)
      await cargarDeudas(usuarioDB.id)
    } catch (err) {
      console.error('Error al actualizar deuda:', err)
      throw err
    }
  }

  const eliminarDeuda = async (id) => {
    try {
      await API.delete(`/deudas/${id}`)
      await cargarDeudas(usuarioDB.id)
    } catch (err) {
      console.error('Error al eliminar deuda:', err)
      throw err
    }
  }

  const totalCuotasDeudas = useMemo(
    () => deudas.reduce((sum, deuda) => sum + Number(deuda.cuota_mensual || 0), 0),
    [deudas]
  )

  const transaccionesAnaliticas = useMemo(() => {
    if (!deudas.length) return transacciones
    return [
      ...transacciones,
      ...deudas.map((deuda) => ({
        id: `cuota-deuda-${deuda.id}`,
        usuario_id: deuda.usuario_id,
        categoria_id: null,
        categoria_nombre: 'Cuotas de deudas',
        monto: Number(deuda.cuota_mensual || 0),
        descripcion: `Cuota mensual · ${deuda.nombre}`,
        fecha: new Date().toISOString(),
        tipo: 'egreso',
        esCuotaDeuda: true,
        deuda
      }))
    ]
  }, [transacciones, deudas])

  // -----------------------------
  // Funciones de Perfil
  // -----------------------------
  const cargarPerfil = async (idUsuario) => {
    try {
      const res = await API.get(`/perfil/${idUsuario}`)
      setPerfil(res.data)
      return res.data
    } catch (err) {
      if (err.response?.status === 404) {
        // Perfil no existe aún
        setPerfil(null)
        return null
      }
      console.error('Error al cargar perfil:', err)
      return null
    }
  }

  const crearPerfil = async (datosPerfil) => {
    try {
      const res = await API.post('/perfil', {
        ...datosPerfil,
        usuario_id: usuarioDB.id
      })
      setPerfil(res.data)
      return res.data
    } catch (err) {
      console.error('Error al crear perfil:', err)
      throw err
    }
  }

  const actualizarPerfil = async (datosPerfil) => {
    try {
      const res = await API.put(`/perfil/${usuarioDB.id}`, datosPerfil)
      setPerfil(res.data)
      return res.data
    } catch (err) {
      console.error('Error al actualizar perfil:', err)
      throw err
    }
  }

  const actualizarUsuario = async (datosUsuario) => {
    try {
      const res = await API.put(`/usuarios/${usuarioDB.id}`, datosUsuario)
      setUsuarioDB(res.data)
      return res.data
    } catch (err) {
      console.error('Error al actualizar usuario:', err)
      throw err
    }
  }

  return (
    <FinanzasContext.Provider
      value={{
        firebaseUser,
        usuarioDB,
        transacciones,
        transaccionesAnaliticas,
        categorias,
        deudas,
        totalCuotasDeudas,
        perfil,
        agregarTransaccion,
        actualizarTransaccion,
        eliminarTransaccion,
        cargarCategorias,
        agregarDeuda,
        actualizarDeuda,
        eliminarDeuda,
        cargarDeudas,
        cargarPerfil,
        crearPerfil,
        actualizarPerfil,
        actualizarUsuario,
        loading,
      }}
    >
      {children}
    </FinanzasContext.Provider>
  )
}

