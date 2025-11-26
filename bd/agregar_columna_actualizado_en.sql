-- Script para agregar las columnas creado_en y actualizado_en a la tabla perfil_usuario

-- Agregar columna creado_en si no existe
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'perfil_usuario' 
        AND column_name = 'creado_en'
    ) THEN
        ALTER TABLE perfil_usuario 
        ADD COLUMN creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
        
        -- Actualizar registros existentes con la fecha actual
        UPDATE perfil_usuario 
        SET creado_en = CURRENT_TIMESTAMP 
        WHERE creado_en IS NULL;
        
        RAISE NOTICE 'Columna creado_en agregada exitosamente';
    ELSE
        RAISE NOTICE 'La columna creado_en ya existe';
    END IF;
END $$;

-- Agregar columna actualizado_en si no existe
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'perfil_usuario' 
        AND column_name = 'actualizado_en'
    ) THEN
        ALTER TABLE perfil_usuario 
        ADD COLUMN actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
        
        -- Actualizar registros existentes con la fecha actual
        UPDATE perfil_usuario 
        SET actualizado_en = CURRENT_TIMESTAMP 
        WHERE actualizado_en IS NULL;
        
        RAISE NOTICE 'Columna actualizado_en agregada exitosamente';
    ELSE
        RAISE NOTICE 'La columna actualizado_en ya existe';
    END IF;
END $$;

-- Verificar la estructura actualizada
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'perfil_usuario' 
ORDER BY ordinal_position;

-- Mostrar los registros
SELECT * FROM perfil_usuario;

