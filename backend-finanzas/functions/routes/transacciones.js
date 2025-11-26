// routes/transacciones.js
const express = require('express');
const { pool } = require('../db/connection');

const router = express.Router();

// Crear una nueva transacción
router.post('/', async (req, res) => {
  const { usuario_id, categoria_id, monto, descripcion, fecha, tipo } = req.body

  if (!usuario_id || !categoria_id || !monto || !tipo) {
    return res.status(400).json({ error: 'Faltan campos obligatorios: usuario_id, categoria_id, monto, tipo' })
  }

  try {
    const result = await pool.query(
      `INSERT INTO transacciones 
        (usuario_id, categoria_id, monto, descripcion, fecha, tipo)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [usuario_id, categoria_id, monto, descripcion || '', fecha || new Date(), tipo]
    )

    res.status(201).json({
      mensaje: 'Transacción registrada correctamente',
      transaccion: result.rows[0]
    })
  } catch (error) {
    console.error('Error al registrar transacción:', error)
    res.status(500).json({ error: 'Error al registrar transacción' })
  }
})

// Obtener transacciones por usuario
router.get('/usuario/:id', async (req, res) => {
  const { id } = req.params

  try {
    const result = await pool.query(
      `SELECT t.*, c.nombre AS categoria_nombre, c.tipo AS categoria_tipo
       FROM transacciones t
       JOIN categorias c ON t.categoria_id = c.id
       WHERE t.usuario_id = $1
       ORDER BY t.fecha DESC`,
      [id]
    )

    res.json(result.rows)
  } catch (error) {
    console.error('Error al obtener transacciones:', error)
    res.status(500).json({ error: 'Error al obtener transacciones' })
  }
})

// Actualizar una transacción (acepta campos parciales)
router.put('/:id', async (req, res) => {
  const { id } = req.params
  const { categoria_id, monto, descripcion, fecha, tipo } = req.body

  try {
    const result = await pool.query(
      `UPDATE transacciones 
       SET categoria_id = COALESCE($1, categoria_id),
           monto = COALESCE($2, monto),
           descripcion = COALESCE($3, descripcion),
           fecha = COALESCE($4, fecha),
           tipo = COALESCE($5, tipo)
       WHERE id = $6
       RETURNING *`,
      [categoria_id, monto, descripcion, fecha, tipo, id]
    )

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Transacción no encontrada' })
    }

    res.json({
      mensaje: 'Transacción actualizada correctamente',
      transaccion: result.rows[0]
    })
  } catch (error) {
    console.error('Error al actualizar transacción:', error)
    res.status(500).json({ error: 'Error al actualizar transacción' })
  }
})


// Eliminar una transacción
router.delete('/:id', async (req, res) => {
  const { id } = req.params

  try {
    const result = await pool.query('DELETE FROM transacciones WHERE id = $1 RETURNING *', [id])

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Transacción no encontrada' })
    }

    res.json({ mensaje: 'Transacción eliminada correctamente' })
  } catch (error) {
    console.error('Error al eliminar transacción:', error)
    res.status(500).json({ error: 'Error al eliminar transacción' })
  }
})

module.exports = router;
