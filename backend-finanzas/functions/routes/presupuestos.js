// routes/presupuestos.js
const express = require('express');
const { pool } = require('../db/connection');

const router = express.Router();

// Crear presupuesto del periodo actual (único por usuario/periodo)
router.post('/', async (req, res) => {
  const { usuario_id, monto, descripcion } = req.body;

  // Fecha actual
  const d = new Date();
  const mes = d.toLocaleString('es-ES', { month: 'long' }); // ejemplo: 'octubre'
  const periodo = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; // formato YYYY-MM

  try {
    // Verificar si ya existe presupuesto activo del mismo mes
    const dup = await pool.query(
      'SELECT id FROM presupuestos WHERE usuario_id = $1 AND periodo = $2',
      [usuario_id, periodo]
    );

    if (dup.rows.length > 0) {
      return res.status(409).json({ error: 'Ya existe un presupuesto para este mes' });
    }

    // Insertar nuevo presupuesto (ahora incluyendo la columna mes)
    const result = await pool.query(
      `INSERT INTO presupuestos (usuario_id, periodo, mes, monto, descripcion)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [usuario_id, periodo, mes, monto, descripcion || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error al crear presupuesto:', error);
    res.status(500).json({ error: 'Error al crear presupuesto' });
  }
});

// Obtener presupuestos con filtros opcionales ?usuario_id=&periodo=
router.get('/', async (req, res) => {
  const { usuario_id, periodo } = req.query;
  try {
    if (usuario_id && periodo) {
      const r = await pool.query(
        'SELECT * FROM presupuestos WHERE usuario_id = $1 AND periodo = $2 ORDER BY id DESC',
        [usuario_id, periodo]
      );
      return res.json(r.rows);
    }

    if (usuario_id) {
      const r = await pool.query(
        'SELECT * FROM presupuestos WHERE usuario_id = $1 ORDER BY periodo DESC, id DESC',
        [usuario_id]
      );
      return res.json(r.rows);
    }

    const r = await pool.query('SELECT * FROM presupuestos ORDER BY periodo DESC, id DESC');
    res.json(r.rows);
  } catch (error) {
    console.error('Error al obtener presupuestos:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Obtener por id
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const r = await pool.query('SELECT * FROM presupuestos WHERE id = $1', [id]);
    if (r.rows.length === 0) return res.status(404).json({ error: 'No encontrado' });
    res.json(r.rows[0]);
  } catch (error) {
    console.error('Error al obtener presupuesto:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Actualizar (permitir cambiar monto y descripcion; opcionalmente periodo o mes)
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { monto, descripcion } = req.body;

  try {
    const result = await pool.query(
      `UPDATE presupuestos 
       SET monto = $1, descripcion = $2 
       WHERE id = $3 
       RETURNING *`,
      [monto, descripcion || null, id]
    );

    if (result.rows.length === 0) return res.status(404).json({ error: 'No encontrado' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al actualizar presupuesto:', error);
    res.status(500).json({ error: 'Error al actualizar presupuesto' });
  }
});

// Eliminar
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const r = await pool.query('DELETE FROM presupuestos WHERE id = $1 RETURNING id', [id]);
    if (r.rows.length === 0) return res.status(404).json({ error: 'No encontrado' });
    res.json({ message: 'Eliminado' });
  } catch (error) {
    console.error('Error al eliminar presupuesto:', error);
    res.status(500).json({ error: 'Error al eliminar presupuesto' });
  }
});

module.exports = router;
