const functions = require('firebase-functions');
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Rutas
app.get('/', (req, res) => {
  res.send('Servidor Backend Financiero funcionando en Firebase Functions');
});

// Test de conexión a la BD
app.get('/test-db', async (req, res) => {
  try {
    const { pool } = require('./db/connection');
    const result = await pool.query('SELECT NOW()');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Error de conexión a la base de datos' });
  }
});

// Importar y usar las rutas existentes
const categoriasRoutes = require('./routes/categorias');
const transaccionesRoutes = require('./routes/transacciones');
const deudasRoutes = require('./routes/deudas');
const usuariosRoutes = require('./routes/usuarios');
const presupuestosRoutes = require('./routes/presupuestos');
const perfilUsuarioRoutes = require('./routes/perfilUsuario');
const usuariosGrupoRoutes = require('./routes/usuarios_grupo');

app.use('/categorias', categoriasRoutes);
app.use('/transacciones', transaccionesRoutes);
app.use('/deudas', deudasRoutes);
app.use('/usuarios', usuariosRoutes);
app.use('/presupuestos', presupuestosRoutes);
app.use('/perfil', perfilUsuarioRoutes);
app.use('/usuarios-grupo', usuariosGrupoRoutes);

// Exportar la función
exports.api = functions.https.onRequest(app);
