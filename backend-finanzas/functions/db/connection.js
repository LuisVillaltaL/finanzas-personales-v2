const { Pool } = require('pg');

// Configuración de la base de datos desde variables de entorno de Firebase
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'finanzas_personales',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

module.exports = { pool };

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
    console.error('No se pudo verificar/crear la tabla deudas (functions):', error)
  }
}

ensureDeudasTable()



