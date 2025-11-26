// routes/perfilUsuario.js
import { Router } from 'express';
import { pool } from '../db/connection.js';

const router = Router();

// Crear un perfil de usuario
router.post('/', async (req, res) => {
  const { usuario_id, telefono, direccion, fecha_nacimiento, ocupacion, genero, foto_perfil_url } = req.body;
  try {
    console.log('=== Creando perfil ===');
    console.log('Datos recibidos:', { usuario_id, telefono, direccion, fecha_nacimiento, ocupacion, genero, foto_perfil_url });
    
    // Limpiar y validar fecha_nacimiento
    let fechaNacimiento = null;
    if (fecha_nacimiento && typeof fecha_nacimiento === 'string' && fecha_nacimiento.trim() !== '') {
      fechaNacimiento = fecha_nacimiento.trim();
    }
    
    // Limpiar otros campos
    const telefonoLimpio = telefono && telefono.trim() !== '' ? telefono.trim() : null;
    const direccionLimpia = direccion && direccion.trim() !== '' ? direccion.trim() : null;
    const ocupacionLimpia = ocupacion && ocupacion.trim() !== '' ? ocupacion.trim() : null;
    const generoLimpio = genero && genero.trim() !== '' ? genero.trim() : null;
    const fotoLimpia = foto_perfil_url && foto_perfil_url.trim() !== '' ? foto_perfil_url.trim() : null;
    
    console.log('Datos procesados:', { 
      usuario_id,
      telefonoLimpio, 
      direccionLimpia, 
      fechaNacimiento, 
      ocupacionLimpia, 
      generoLimpio, 
      fotoLimpia 
    });
    
    const result = await pool.query(
      'INSERT INTO perfil_usuario (usuario_id, telefono, direccion, fecha_nacimiento, ocupacion, genero, foto_perfil_url) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [usuario_id, telefonoLimpio, direccionLimpia, fechaNacimiento, ocupacionLimpia, generoLimpio, fotoLimpia]
    );
    
    console.log('Perfil creado exitosamente:', result.rows[0]);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error al crear perfil (detalles):', error.message);
    console.error('Stack completo:', error.stack);
    res.status(500).json({ error: 'Error al crear perfil de usuario', detalle: error.message });
  }
});

// Obtener perfil de usuario por ID
router.get('/:usuario_id', async (req, res) => {
  const { usuario_id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM perfil_usuario WHERE usuario_id = $1', [usuario_id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Perfil de usuario no encontrado' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al obtener perfil de usuario:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Actualizar perfil de usuario
router.put('/:usuario_id', async (req, res) => {
  const { usuario_id } = req.params;
  const { telefono, direccion, fecha_nacimiento, ocupacion, genero, foto_perfil_url } = req.body;
  try {
    console.log('=== Actualizando perfil ===');
    console.log('usuario_id:', usuario_id);
    console.log('Datos recibidos:', { telefono, direccion, fecha_nacimiento, ocupacion, genero, foto_perfil_url });
    
    // Limpiar y validar fecha_nacimiento
    let fechaNacimiento = null;
    if (fecha_nacimiento && typeof fecha_nacimiento === 'string' && fecha_nacimiento.trim() !== '') {
      fechaNacimiento = fecha_nacimiento.trim();
    }
    
    // Limpiar otros campos
    const telefonoLimpio = telefono && telefono.trim() !== '' ? telefono.trim() : null;
    const direccionLimpia = direccion && direccion.trim() !== '' ? direccion.trim() : null;
    const ocupacionLimpia = ocupacion && ocupacion.trim() !== '' ? ocupacion.trim() : null;
    const generoLimpio = genero && genero.trim() !== '' ? genero.trim() : null;
    const fotoLimpia = foto_perfil_url && foto_perfil_url.trim() !== '' ? foto_perfil_url.trim() : null;
    
    console.log('Datos procesados:', { 
      telefonoLimpio, 
      direccionLimpia, 
      fechaNacimiento, 
      ocupacionLimpia, 
      generoLimpio, 
      fotoLimpia 
    });
    
    const result = await pool.query(
      'UPDATE perfil_usuario SET telefono = $1, direccion = $2, fecha_nacimiento = $3, ocupacion = $4, genero = $5, foto_perfil_url = $6, actualizado_en = CURRENT_TIMESTAMP WHERE usuario_id = $7 RETURNING *',
      [telefonoLimpio, direccionLimpia, fechaNacimiento, ocupacionLimpia, generoLimpio, fotoLimpia, usuario_id]
    );
    
    console.log('Resultado de la consulta:', result.rows);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Perfil de usuario no encontrado' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al actualizar perfil (detalles):', error.message);
    console.error('Stack completo:', error.stack);
    res.status(500).json({ error: 'Error al actualizar perfil de usuario', detalle: error.message });
  }
});

// Eliminar perfil de usuario
router.delete('/:usuario_id', async (req, res) => {
  const { usuario_id } = req.params;
  try {
    const result = await pool.query('DELETE FROM perfil_usuario WHERE usuario_id = $1 RETURNING *', [usuario_id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Perfil de usuario no encontrado' });
    }
    res.json({ message: 'Perfil de usuario eliminado' });
  } catch (error) {
    console.error('Error al eliminar perfil:', error);
    res.status(500).json({ error: 'Error al eliminar perfil de usuario' });
  }
});

export default router;
