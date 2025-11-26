-- ================================================================
-- Script para eliminar categorías duplicadas
-- ================================================================
-- Este script mantiene solo una instancia de cada categoría duplicada
-- (la que tenga el ID más bajo) y elimina las demás.
-- ================================================================

-- 1. CONSULTAR CATEGORÍAS DUPLICADAS (para revisión)
-- Ejecuta esto primero para ver qué categorías están duplicadas
SELECT 
    nombre, 
    tipo, 
    COUNT(*) as cantidad_duplicados
FROM categorias
GROUP BY nombre, tipo
HAVING COUNT(*) > 1
ORDER BY nombre;

-- ================================================================

-- 2. VER DETALLES DE LAS DUPLICADAS (con sus IDs)
SELECT 
    id,
    nombre,
    tipo,
    fecha_creacion
FROM categorias
WHERE (nombre, tipo) IN (
    SELECT nombre, tipo
    FROM categorias
    GROUP BY nombre, tipo
    HAVING COUNT(*) > 1
)
ORDER BY nombre, tipo, id;

-- ================================================================

-- 3. ELIMINAR DUPLICADOS (mantiene el registro con ID más bajo)
-- ⚠️ IMPORTANTE: Ejecuta esto solo después de verificar los pasos 1 y 2

DELETE FROM categorias
WHERE id IN (
    SELECT id
    FROM (
        SELECT 
            id,
            ROW_NUMBER() OVER (
                PARTITION BY nombre, tipo 
                ORDER BY id ASC
            ) as row_num
        FROM categorias
    ) t
    WHERE row_num > 1
);

-- ================================================================

-- 4. VERIFICAR QUE YA NO HAY DUPLICADOS
SELECT 
    nombre, 
    tipo, 
    COUNT(*) as cantidad
FROM categorias
GROUP BY nombre, tipo
HAVING COUNT(*) > 1;

-- Si este query no retorna resultados, significa que ya no hay duplicados ✓

-- ================================================================

-- 5. VER TODAS LAS CATEGORÍAS LIMPIAS
SELECT 
    id,
    nombre,
    tipo,
    fecha_creacion
FROM categorias
ORDER BY tipo, nombre;

-- ================================================================

-- 6. AGREGAR CONSTRAINT PARA PREVENIR DUPLICADOS EN EL FUTURO (OPCIONAL)
-- Este constraint evita que se puedan crear categorías duplicadas

ALTER TABLE categorias 
ADD CONSTRAINT unique_categoria_nombre_tipo 
UNIQUE (nombre, tipo);

-- ================================================================
-- NOTAS:
-- - Ejecuta los pasos en orden
-- - Revisa los resultados de los pasos 1 y 2 antes de ejecutar el paso 3
-- - El paso 6 es opcional pero recomendado para evitar duplicados futuros
-- - Si tienes transacciones o presupuestos que referencian categorías
--   duplicadas, PostgreSQL las actualizará automáticamente al ID que
--   se mantuvo (gracias a las claves foráneas)
-- ================================================================


