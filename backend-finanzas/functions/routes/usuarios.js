// routes/usuarios.js
const express = require('express');
const { pool } = require('../db/connection');

const router = express.Router();

// Crear un usuario
// Crear un usuario (registrar o validar si ya existe)
router.post('/', async (req, res) => {
  const { uid_firebase, nombre, correo } = req.body;
  try {
    // Verificar si el usuario ya existe por su UID
    const existe = await pool.query(
      'SELECT * FROM usuarios WHERE uid_firebase = $1',
      [uid_firebase]
    );

    if (existe.rows.length > 0) {
      return res.status(200).json({ message: 'Usuario ya existe', usuario: existe.rows[0] });
    }

    // Insertar nuevo si no existe
    const result = await pool.query(
      'INSERT INTO usuarios (uid_firebase, nombre, correo) VALUES ($1, $2, $3) RETURNING *',
      [uid_firebase, nombre, correo]
    );

    res.status(201).json({ message: 'Usuario creado', usuario: result.rows[0] });

  } catch (error) {
    console.error('Error al crear/verificar usuario:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});


// Obtener todos los usuarios
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM usuarios');
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Obtener usuario por UID Firebase
router.get('/uid/:uid_firebase', async (req, res) => {
  const { uid_firebase } = req.params;
  try {
    const result = await pool.query(
      'SELECT * FROM usuarios WHERE uid_firebase = $1',
      [uid_firebase]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al obtener usuario por UID:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Actualizar un usuario
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre, correo } = req.body;
  try {
    const result = await pool.query(
      'UPDATE usuarios SET nombre = $1, correo = $2 WHERE id = $3 RETURNING *',
      [nombre, correo, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    res.status(500).json({ error: 'Error al actualizar usuario' });
  }
});

// Eliminar un usuario
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM usuarios WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    res.json({ message: 'Usuario eliminado' });
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    res.status(500).json({ error: 'Error al eliminar usuario' });
  }
});

module.exports = router;
