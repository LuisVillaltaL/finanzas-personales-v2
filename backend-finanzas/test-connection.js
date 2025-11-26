// Script para probar la conexión a la base de datos
import { pool } from './db/connection.js';

console.log('🔍 Probando conexión a PostgreSQL...\n');

async function testConnection() {
  try {
    // Test 1: Conexión básica
    console.log('Test 1: Conexión básica');
    const result = await pool.query('SELECT NOW()');
    console.log('✅ Conexión exitosa:', result.rows[0].now);
    console.log('');

    // Test 2: Verificar tablas existentes
    console.log('Test 2: Verificar tablas existentes');
    const tables = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name;
    `);
    
    if (tables.rows.length === 0) {
      console.log('❌ NO HAY TABLAS en la base de datos');
      console.log('');
      console.log('SOLUCIÓN: Ejecuta el script SQL:');
      console.log('psql -U postgres -d "Finanzas-Personales" -f "bd/Finanzas personales.sql"');
    } else {
      console.log('✅ Tablas encontradas:');
      tables.rows.forEach(row => console.log('  -', row.table_name));
    }
    console.log('');

    // Test 3: Verificar tabla usuarios específicamente
    console.log('Test 3: Verificar tabla usuarios');
    const usuariosTable = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'usuarios'
      ORDER BY ordinal_position;
    `);
    
    if (usuariosTable.rows.length === 0) {
      console.log('❌ La tabla "usuarios" NO EXISTE');
      console.log('');
      console.log('SOLUCIÓN: Crea las tablas ejecutando:');
      console.log('psql -U postgres -d "Finanzas-Personales" -f "bd/verificar_y_crear_tablas.sql"');
    } else {
      console.log('✅ Estructura de tabla usuarios:');
      usuariosTable.rows.forEach(row => {
        console.log(`  - ${row.column_name}: ${row.data_type}`);
      });
    }
    console.log('');

    // Test 4: Contar usuarios existentes
    console.log('Test 4: Usuarios existentes');
    const count = await pool.query('SELECT COUNT(*) FROM usuarios');
    console.log(`✅ Total de usuarios: ${count.rows[0].count}`);
    console.log('');

    console.log('========================================');
    console.log('✅ TODAS LAS PRUEBAS PASARON');
    console.log('========================================');
    console.log('');
    console.log('El backend debería funcionar correctamente.');
    console.log('Si sigues teniendo errores, comparte los logs del backend.');
    
  } catch (error) {
    console.error('');
    console.error('========================================');
    console.error('❌ ERROR EN LA PRUEBA');
    console.error('========================================');
    console.error('');
    console.error('Tipo de error:', error.name);
    console.error('Mensaje:', error.message);
    console.error('');
    
    if (error.code === 'ECONNREFUSED') {
      console.error('PROBLEMA: PostgreSQL no está corriendo o no acepta conexiones');
      console.error('');
      console.error('SOLUCIÓN:');
      console.error('1. Verifica que PostgreSQL esté corriendo en Servicios de Windows');
      console.error('2. O inicia PostgreSQL manualmente');
    } else if (error.code === '42P01') {
      console.error('PROBLEMA: La tabla no existe');
      console.error('');
      console.error('SOLUCIÓN: Ejecuta el script SQL:');
      console.error('psql -U postgres -d "Finanzas-Personales" -f "bd/verificar_y_crear_tablas.sql"');
    } else if (error.code === '3D000') {
      console.error('PROBLEMA: La base de datos "Finanzas-Personales" no existe');
      console.error('');
      console.error('SOLUCIÓN:');
      console.error('1. Crea la base de datos:');
      console.error('   psql -U postgres -c "CREATE DATABASE \\"Finanzas-Personales\\";"');
      console.error('2. Luego ejecuta el script SQL:');
      console.error('   psql -U postgres -d "Finanzas-Personales" -f "bd/Finanzas personales.sql"');
    } else if (error.code === '28P01') {
      console.error('PROBLEMA: Contraseña incorrecta en el archivo .env');
      console.error('');
      console.error('SOLUCIÓN:');
      console.error('1. Verifica el archivo backend-finanzas/.env');
      console.error('2. Asegúrate de que DB_PASSWORD sea correcto');
    } else {
      console.error('Código de error:', error.code);
      console.error('');
      console.error('Detalles completos:');
      console.error(error);
    }
  } finally {
    await pool.end();
    process.exit();
  }
}

testConnection();




