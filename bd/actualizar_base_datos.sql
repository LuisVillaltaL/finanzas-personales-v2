-- Script para actualizar la base de datos con la tabla perfil_usuario
-- Verificar si la tabla ya existe
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'perfil_usuario') THEN
        -- Crear tabla de perfil de usuario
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
        
        RAISE NOTICE 'Tabla perfil_usuario creada exitosamente';
    ELSE
        RAISE NOTICE 'La tabla perfil_usuario ya existe';
    END IF;
END $$;

