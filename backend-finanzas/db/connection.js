import pkg from 'pg'
import dotenv from 'dotenv'

dotenv.config()

const { Pool } = pkg

export const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
})

const ensureDeudasTable = async () => {
  try {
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
  } catch (error) {
    console.error('No se pudo verificar/crear la tabla deudas:', error)
  }
}

ensureDeudasTable()