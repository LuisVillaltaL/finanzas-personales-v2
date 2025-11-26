-- Script para verificar y crear todas las tablas necesarias
-- Ejecuta este script si tienes problemas de login (Error 500)

-- Conectarse a la base de datos Finanzas-Personales
\c "Finanzas-Personales"

-- Verificar tablas existentes
\echo '=== Verificando tablas existentes ==='
\dt

-- Crear tabla de usuarios si no existe
CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    uid_firebase VARCHAR(100) UNIQUE NOT NULL,
    nombre VARCHAR(100),
    correo VARCHAR(150) UNIQUE,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Crear tabla de categorías si no existe
CREATE TABLE IF NOT EXISTS categorias (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    tipo VARCHAR(10) NOT NULL CHECK (tipo IN ('ingreso', 'egreso'))
);

-- Crear tabla de transacciones si no existe
CREATE TABLE IF NOT EXISTS transacciones (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
    categoria_id INTEGER REFERENCES categorias(id) ON DELETE SET NULL,
    monto NUMERIC(10,2) NOT NULL,
    descripcion TEXT,
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    tipo VARCHAR(10) NOT NULL CHECK (tipo IN ('ingreso', 'egreso'))
);

-- Crear tabla de deudas si no existe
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

-- Crear tabla de presupuestos si no existe
CREATE TABLE IF NOT EXISTS presupuestos (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
    mes VARCHAR(7) NOT NULL,
    monto NUMERIC(10,2) NOT NULL,
    categoria_id INTEGER REFERENCES categorias(id) ON DELETE SET NULL
);

-- Crear tabla de grupos si no existe
CREATE TABLE IF NOT EXISTS grupos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL
);

-- Crear tabla de usuarios_grupo si no existe
CREATE TABLE IF NOT EXISTS usuarios_grupo (
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
    grupo_id INTEGER REFERENCES grupos(id) ON DELETE CASCADE,
    PRIMARY KEY (usuario_id, grupo_id)
);

-- Crear tabla de perfil_usuario si no existe
CREATE TABLE IF NOT EXISTS perfil_usuario (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE UNIQUE,
    telefono VARCHAR(20),
    direccion TEXT,
    fecha_nacimiento DATE,
    ocupacion VARCHAR(100),
    genero VARCHAR(20),
    foto_perfil_url TEXT,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insertar categorías de ejemplo si no existen
INSERT INTO categorias (nombre, tipo) 
SELECT 'Salario', 'ingreso'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nombre = 'Salario');

INSERT INTO categorias (nombre, tipo) 
SELECT 'Supermercado', 'egreso'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nombre = 'Supermercado');

INSERT INTO categorias (nombre, tipo) 
SELECT 'Transporte', 'egreso'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nombre = 'Transporte');

INSERT INTO categorias (nombre, tipo) 
SELECT 'Restaurante', 'egreso'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nombre = 'Restaurante');

INSERT INTO categorias (nombre, tipo) 
SELECT 'Entretenimiento', 'egreso'
WHERE NOT EXISTS (SELECT 1 FROM categorias WHERE nombre = 'Entretenimiento');

-- Mostrar resumen
\echo ''
\echo '=== RESUMEN: Tablas creadas ==='
\dt

\echo ''
\echo '=== Categorias disponibles ==='
SELECT * FROM categorias;

\echo ''
\echo '¡Listo! Todas las tablas están creadas.'
\echo 'Ahora reinicia el backend: cd backend-finanzas && npm start'




