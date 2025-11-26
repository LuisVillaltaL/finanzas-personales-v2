// routes/categorias.js
const express = require('express');
const { pool } = require('../db/connection');

const router = express.Router();

// Obtener todas las categorías
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM categorias ORDER BY tipo, nombre')
    res.json(result.rows)
  } catch (error) {
    console.error('Error al obtener categorías:', error)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

// Obtener una categoría por ID
router.get('/:id', async (req, res) => {
  const { id } = req.params
  try {
    const result = await pool.query('SELECT * FROM categorias WHERE id = $1', [id])
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Categoría no encontrada' })
    }
    res.json(result.rows[0])
  } catch (error) {
    console.error('Error al obtener categoría por ID:', error)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

// Crear una nueva categoría
router.post('/', async (req, res) => {
  const { nombre, tipo } = req.body
  try {
    const result = await pool.query(
      'INSERT INTO categorias (nombre, tipo) VALUES ($1, $2) RETURNING *',
      [nombre, tipo]
    )
    res.status(201).json(result.rows[0])
  } catch (error) {
    console.error('Error al crear categoría:', error)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

// Actualizar una categoría existente
router.put('/:id', async (req, res) => {
  const { id } = req.params
  const { nombre, tipo } = req.body
  try {
    const result = await pool.query(
      'UPDATE categorias SET nombre = $1, tipo = $2 WHERE id = $3 RETURNING *',
      [nombre, tipo, id]
    )
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Categoría no encontrada' })
    }
    res.json(result.rows[0])
  } catch (error) {
    console.error('Error al actualizar categoría:', error)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

// Eliminar una categoría
router.delete('/:id', async (req, res) => {
  const { id } = req.params
  try {
    const result = await pool.query('DELETE FROM categorias WHERE id = $1 RETURNING *', [id])
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Categoría no encontrada' })
    }
    res.json({ mensaje: 'Categoría eliminada correctamente' })
  } catch (error) {
    console.error('Error al eliminar categoría:', error)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

module.exports = router;
