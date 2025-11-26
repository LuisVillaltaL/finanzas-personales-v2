-- Tabla de usuarios (autenticados por Firebase)
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    uid_firebase VARCHAR(100) UNIQUE NOT NULL,
    nombre VARCHAR(100),
    correo VARCHAR(150) UNIQUE,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de categorías (ingresos y egresos)
CREATE TABLE categorias (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    tipo VARCHAR(10) NOT NULL CHECK (tipo IN ('ingreso', 'egreso'))
);

-- Tabla de transacciones (movimientos financieros)
CREATE TABLE transacciones (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
    categoria_id INTEGER REFERENCES categorias(id) ON DELETE SET NULL,
    monto NUMERIC(10,2) NOT NULL,
    descripcion TEXT,
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    tipo VARCHAR(10) NOT NULL CHECK (tipo IN ('ingreso', 'egreso'))
);

-- Tabla de presupuestos mensuales
CREATE TABLE presupuestos (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
    mes VARCHAR(7) NOT NULL,  -- formato: YYYY-MM (ejemplo: '2025-07')
    monto NUMERIC(10,2) NOT NULL,
    categoria_id INTEGER REFERENCES categorias(id) ON DELETE SET NULL
);

-- Tabla de grupos 
CREATE TABLE grupos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL
);

-- Tabla de usuarios por grupo 
CREATE TABLE usuarios_grupo (
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
    grupo_id INTEGER REFERENCES grupos(id) ON DELETE CASCADE,
    PRIMARY KEY (usuario_id, grupo_id)
);

-- Tabla de perfil de usuario
CREATE TABLE perfil_usuario (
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


-- Datos de ejemplo para categorías
INSERT INTO categorias (nombre, tipo) VALUES
('Salario', 'ingreso'),
('Supermercado', 'egreso'),
('Transporte', 'egreso'),
('Restaurante', 'egreso'),
('Entretenimiento', 'egreso');


