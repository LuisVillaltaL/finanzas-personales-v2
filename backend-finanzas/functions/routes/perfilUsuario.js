// routes/perfilUsuario.js
const express = require('express');
const { pool } = require('../db/connection');

const router = express.Router();

// Crear un perfil de usuario
router.post('/', async (req, res) => {
  const { usuario_id, telefono, direccion, fecha_nacimiento, ocupacion, genero, foto_perfil_url } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO perfil_usuario (usuario_id, telefono, direccion, fecha_nacimiento, ocupacion, genero, foto_perfil_url) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [usuario_id, telefono, direccion, fecha_nacimiento, ocupacion, genero, foto_perfil_url]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error al crear perfil:', error);
    res.status(500).json({ error: 'Error al crear perfil de usuario' });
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
    const result = await pool.query(
      'UPDATE perfil_usuario SET telefono = $1, direccion = $2, fecha_nacimiento = $3, ocupacion = $4, genero = $5, foto_perfil_url = $6 WHERE usuario_id = $7 RETURNING *',
      [telefono, direccion, fecha_nacimiento, ocupacion, genero, foto_perfil_url, usuario_id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Perfil de usuario no encontrado' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al actualizar perfil:', error);
    res.status(500).json({ error: 'Error al actualizar perfil de usuario' });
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

module.exports = router;
