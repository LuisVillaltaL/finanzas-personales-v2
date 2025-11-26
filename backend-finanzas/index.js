import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import { pool } from './db/connection.js'

// Configurar __dirname para ES modules
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
app.use(cors())
app.use(express.json())

// Servir archivos estáticos (fotos de perfil)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

app.get('/', (req, res) => {
  res.send('Servidor Backend Financiero funcionando')
})

// TEST: conexión a la BD
app.get('/test-db', async (req, res) => {
  const result = await pool.query('SELECT NOW()')
  res.json(result.rows)
})

//Ruta de categorias
import categoriasRoutes from './routes/categorias.js'
app.use('/categorias', categoriasRoutes)

//ruta de transacciones
import transaccionesRoutes from './routes/transacciones.js'
app.use('/transacciones', transaccionesRoutes)

// ruta deudas
import deudasRoutes from './routes/deudas.js'
app.use('/deudas', deudasRoutes)

//ruta usuarios
import usuariosRoutes from './routes/usuarios.js'
app.use('/usuarios', usuariosRoutes)

//ruta de presupuestos 
import presupuestosRoutes from './routes/presupuestos.js';
app.use('/presupuestos', presupuestosRoutes);

//ruta perfil-usuario
import perfilUsuarioRoutes from './routes/perfilUsuario.js';
app.use('/perfil', perfilUsuarioRoutes);

//ruta uploads (subir fotos)
import uploadsRoutes from './routes/uploads.js';
app.use('/uploads', uploadsRoutes);


const PORT = process.env.PORT || 4000
app.listen(PORT, () => {
  console.log(`🚀 Servidor escuchando en http://localhost:${PORT}`)
})
