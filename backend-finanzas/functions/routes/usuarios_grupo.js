// routes/usuarios_grupo.js
const express = require('express');
const { pool } = require('../db/connection');

const router = express.Router();

// Obtener grupos de un usuario
router.get('/usuario/:id', async (req, res) => {
  const { id } = req.params
  try {
    const result = await pool.query(
      `SELECT g.*
       FROM usuarios_grupo ug
       JOIN grupos g ON ug.grupo_id = g.id
       WHERE ug.usuario_id = $1`,
      [id]
    )
    res.json(result.rows)
  } catch (error) {
    console.error('Error al obtener grupos del usuario:', error)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

// Agregar usuario a grupo
router.post('/', async (req, res) => {
  const { usuario_id, grupo_id } = req.body
  try {
    await pool.query(
      'INSERT INTO usuarios_grupo (usuario_id, grupo_id) VALUES ($1, $2)',
      [usuario_id, grupo_id]
    )
    res.status(201).json({ mensaje: 'Usuario agregado al grupo correctamente' })
  } catch (error) {
    console.error('Error al agregar usuario a grupo:', error)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

module.exports = router;
