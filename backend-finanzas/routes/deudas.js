import { Router } from 'express'
import { pool } from '../db/connection.js'

const router = Router()

const ensureDeudasTable = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS deudas (
      id SERIAL PRIMARY KEY,
      usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
      nombre VARCHAR(120) NOT NULL,
      monto NUMERIC(12,2) NOT NULL,
      tasa_anual NUMERIC(6,3) DEFAULT 0,
      cuota_mensual NUMERIC(12,2) NOT NULL,
      saldo_actual NUMERIC(12,2),
      descripcion TEXT,
      fecha_registro DATE DEFAULT CURRENT_DATE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `)
}

// Obtener deudas por usuario
router.get('/usuario/:id', async (req, res) => {
  const { id } = req.params

  try {
    await ensureDeudasTable()
    const result = await pool.query(
      `SELECT d.*
       FROM deudas d
       WHERE d.usuario_id = $1
       ORDER BY d.fecha_registro DESC, d.id DESC`,
      [id]
    )

    res.json(result.rows)
  } catch (error) {
    console.error('Error al obtener deudas:', error)
    res.status(500).json({ error: 'Error al obtener deudas' })
  }
})

// Crear una nueva deuda
router.post('/', async (req, res) => {
  const {
    usuario_id,
    nombre,
    monto,
    tasa_anual,
    cuota_mensual,
    saldo_actual,
    descripcion,
    fecha_registro
  } = req.body

  const usuarioIdNumero = Number(usuario_id)
  const montoNumero = Number(monto)
  const cuotaNumero = Number(cuota_mensual)
  const tasaNumero = tasa_anual !== undefined ? Number(tasa_anual) : 0
  const saldoNumero =
    saldo_actual !== undefined && saldo_actual !== null && saldo_actual !== ''
      ? Number(saldo_actual)
      : null

  if (
    Number.isNaN(usuarioIdNumero) ||
    usuarioIdNumero <= 0 ||
    !nombre ||
    Number.isNaN(montoNumero) ||
    Number.isNaN(cuotaNumero) ||
    montoNumero <= 0 ||
    cuotaNumero <= 0
  ) {
    return res.status(400).json({
      error: 'Faltan campos obligatorios: usuario_id, nombre, monto, cuota_mensual'
    })
  }

  try {
    await ensureDeudasTable()
    const result = await pool.query(
      `INSERT INTO deudas
        (usuario_id, nombre, monto, tasa_anual, cuota_mensual, saldo_actual, descripcion, fecha_registro)
       VALUES ($1::integer, $2, $3::numeric, $4::numeric, $5::numeric, COALESCE($6::numeric, $3::numeric), $7, COALESCE($8::date, CURRENT_DATE))
       RETURNING *`,
      [
        usuarioIdNumero,
        nombre,
        montoNumero,
        tasaNumero,
        cuotaNumero,
        saldoNumero,
        descripcion || '',
        fecha_registro || null
      ]
    )

    res.status(201).json({
      mensaje: 'Deuda registrada correctamente',
      deuda: result.rows[0]
    })
  } catch (error) {
    console.error('Error al registrar deuda:', error)
    res.status(500).json({ error: 'Error al registrar deuda', detalle: error.message })
  }
})

// Actualizar una deuda
router.put('/:id', async (req, res) => {
  const { id } = req.params
  const {
    nombre,
    monto,
    tasa_anual,
    cuota_mensual,
    saldo_actual,
    descripcion,
    fecha_registro
  } = req.body

  const montoNumero =
    monto !== undefined && monto !== null && monto !== '' ? Number(monto) : undefined
  const tasaNumero =
    tasa_anual !== undefined && tasa_anual !== null && tasa_anual !== '' ? Number(tasa_anual) : undefined
  const cuotaNumero =
    cuota_mensual !== undefined && cuota_mensual !== null && cuota_mensual !== ''
      ? Number(cuota_mensual)
      : undefined
  const saldoNumero =
    saldo_actual !== undefined && saldo_actual !== null && saldo_actual !== ''
      ? Number(saldo_actual)
      : undefined

  try {
    await ensureDeudasTable()
    const result = await pool.query(
      `UPDATE deudas
       SET nombre = COALESCE($1, nombre),
           monto = COALESCE($2::numeric, monto),
           tasa_anual = COALESCE($3::numeric, tasa_anual),
           cuota_mensual = COALESCE($4::numeric, cuota_mensual),
           saldo_actual = COALESCE($5::numeric, saldo_actual),
           descripcion = COALESCE($6, descripcion),
           fecha_registro = COALESCE($7::date, fecha_registro),
           updated_at = NOW()
       WHERE id = $8
       RETURNING *`,
      [
        nombre,
        montoNumero,
        tasaNumero,
        cuotaNumero,
        saldoNumero,
        descripcion,
        fecha_registro || null,
        id
      ]
    )

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Deuda no encontrada' })
    }

    res.json({
      mensaje: 'Deuda actualizada correctamente',
      deuda: result.rows[0]
    })
  } catch (error) {
    console.error('Error al actualizar deuda:', error)
    res.status(500).json({ error: 'Error al actualizar deuda', detalle: error.message })
  }
})

// Eliminar una deuda
router.delete('/:id', async (req, res) => {
  const { id } = req.params

  try {
    await ensureDeudasTable()
    const result = await pool.query('DELETE FROM deudas WHERE id = $1 RETURNING *', [id])

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Deuda no encontrada' })
    }

    res.json({ mensaje: 'Deuda eliminada correctamente' })
  } catch (error) {
    console.error('Error al eliminar deuda:', error)
    res.status(500).json({ error: 'Error al eliminar deuda', detalle: error.message })
  }
})

export default router

