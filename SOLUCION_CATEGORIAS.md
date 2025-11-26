# 🔧 Solución: Problemas con Categorías

## ✅ Cambios Realizados

### 1. **Agregado enlace "Categorías" al Sidebar**

**Archivo modificado:** `frontend-finanzas/src/components/Sidebar/Sidebar.jsx`

Ahora verás una nueva opción en el menú lateral:
- 📋 Dashboard
- 💱 Transacciones
- 💳 Deudas
- 💰 Presupuestos
- **📝 Categorías** ← ¡NUEVO!
- 👤 Perfil
- 📊 Reportes

---

### 2. **Función `cargarCategorias` expuesta en el contexto**

**Archivo modificado:** `frontend-finanzas/src/context/FinanzasContext.jsx`

El componente `GestionCategorias` ahora puede:
- ✅ Crear nuevas categorías
- ✅ Editar categorías existentes
- ✅ Eliminar categorías
- ✅ Crear categorías básicas predefinidas

---

## 🗑️ Eliminar Categorías Duplicadas

### Script SQL creado: `bd/eliminar_categorias_duplicadas.sql`

### Pasos para ejecutar:

#### **Paso 1: Conectarse a PostgreSQL**

```bash
# Opción 1: Desde terminal
psql -h TU_HOST -U TU_USUARIO -d TU_BASE_DE_DATOS

# Opción 2: Usar pgAdmin o DBeaver (herramientas gráficas)
```

#### **Paso 2: Ver categorías duplicadas (REVISAR PRIMERO)**

```sql
-- Ejecuta esto para ver qué categorías están duplicadas
SELECT 
    nombre, 
    tipo, 
    COUNT(*) as cantidad_duplicados
FROM categorias
GROUP BY nombre, tipo
HAVING COUNT(*) > 1
ORDER BY nombre;
```

**Ejemplo de salida:**
```
     nombre      |  tipo   | cantidad_duplicados
-----------------+---------+--------------------
 Alimentación    | egreso  |                  3
 Salario         | ingreso |                  2
 Transporte      | egreso  |                  2
```

#### **Paso 3: Ver detalles con IDs**

```sql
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
```

**Ejemplo de salida:**
```
 id |    nombre     |  tipo   |     fecha_creacion      
----+---------------+---------+-------------------------
  1 | Alimentación  | egreso  | 2025-01-10 10:00:00
  5 | Alimentación  | egreso  | 2025-01-12 14:30:00  ← Se eliminará
  9 | Alimentación  | egreso  | 2025-01-15 09:20:00  ← Se eliminará
```

#### **Paso 4: Eliminar duplicados (MANTIENE EL ID MÁS BAJO)**

⚠️ **IMPORTANTE:** Solo ejecuta esto después de revisar los pasos anteriores.

```sql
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
```

**Resultado esperado:**
```
DELETE 5
-- (Número de registros eliminados)
```

#### **Paso 5: Verificar que ya no hay duplicados**

```sql
SELECT 
    nombre, 
    tipo, 
    COUNT(*) as cantidad
FROM categorias
GROUP BY nombre, tipo
HAVING COUNT(*) > 1;
```

✅ **Si no retorna resultados = ¡No hay duplicados!**

#### **Paso 6 (OPCIONAL): Prevenir duplicados futuros**

```sql
-- Agrega un constraint UNIQUE
ALTER TABLE categorias 
ADD CONSTRAINT unique_categoria_nombre_tipo 
UNIQUE (nombre, tipo);
```

Esto evitará que se puedan crear categorías duplicadas en el futuro.

---

## 🎯 Cómo usar la página de Categorías

### Acceso:
1. Inicia sesión en la aplicación
2. En el menú lateral, haz clic en **"Categorías"**

### Funciones disponibles:

#### **A. Crear Categorías Básicas (Recomendado para empezar)**

1. Haz clic en el botón verde **"⚡ Categorías Básicas"**
2. Confirma la acción
3. Se crearán automáticamente 12 categorías comunes:

**Ingresos:**
- 💰 Salario
- 💼 Freelance
- 📈 Inversiones
- 🏪 Ventas

**Egresos:**
- 🍔 Alimentación
- 🚗 Transporte
- 🏠 Vivienda
- 🎬 Entretenimiento
- 💊 Salud
- 📚 Educación
- 💡 Servicios
- 🛍️ Compras

#### **B. Crear Nueva Categoría Manual**

1. Haz clic en el botón azul **"+ Nueva Categoría"**
2. Aparecerá un formulario:
   - **Nombre:** Escribe el nombre (ej: "Netflix", "Gasolina")
   - **Tipo:** Selecciona "Ingreso" o "Egreso"
3. Haz clic en **"Crear"**
4. ✅ Categoría creada

#### **C. Editar Categoría**

1. Busca la categoría en la lista
2. Haz clic en el botón **✏️ (Editar)**
3. Modifica el nombre o tipo
4. Haz clic en **"Actualizar"**

#### **D. Eliminar Categoría**

1. Busca la categoría en la lista
2. Haz clic en el botón **🗑️ (Eliminar)**
3. Confirma la acción

⚠️ **Nota:** No puedes eliminar categorías que estén siendo usadas en transacciones o presupuestos.

---

## 🔍 Verificar que todo funciona

### Checklist:

- [ ] Puedes ver "Categorías" en el menú lateral
- [ ] Al hacer clic en "Categorías", se carga la página correctamente
- [ ] Puedes ver el botón "+ Nueva Categoría"
- [ ] Puedes crear una categoría de prueba
- [ ] Las categorías se listan correctamente (Ingresos a la izquierda, Egresos a la derecha)
- [ ] Puedes editar y eliminar categorías
- [ ] No hay categorías duplicadas en la lista

---

## 🐛 Troubleshooting

### Problema: "No puedo ver la opción Categorías en el menú"

**Solución:**
1. Refresca el navegador (Ctrl + F5 o Cmd + Shift + R)
2. Si estás en desarrollo local, reinicia el servidor:
   ```bash
   cd frontend-finanzas
   npm run dev
   ```

### Problema: "Error al cargar categorías"

**Posibles causas:**
1. Backend no está corriendo
2. Base de datos no está conectada
3. Error en la consulta SQL

**Solución:**
1. Verifica que el backend esté corriendo en `http://localhost:4000`
2. Revisa la consola del navegador (F12) para ver errores
3. Revisa los logs del backend

### Problema: "No puedo crear categorías"

**Verifica:**
1. Que estés autenticado (no te haya expirado la sesión)
2. Que el formulario esté visible (haz clic en "+ Nueva Categoría")
3. Que hayas llenado el campo "Nombre"
4. Revisa la consola del navegador para ver el error exacto

### Problema: "Sigo viendo categorías duplicadas después del script"

**Soluciones:**
1. Ejecuta de nuevo el paso 1 del script SQL para verificar
2. Si hay duplicados con nombres ligeramente diferentes (ej: "Alimentación" vs "alimentación"), elimínalos manualmente:
   ```sql
   DELETE FROM categorias WHERE id = ID_A_ELIMINAR;
   ```
3. Refresca la aplicación frontend (F5)

---

## 📝 Notas Importantes

1. **Categorías predefinidas:**
   - Solo ejecuta "Categorías Básicas" UNA vez
   - Si ya las creaste, no las vuelvas a crear (generará duplicados)

2. **Nombres de categorías:**
   - Usa nombres descriptivos y cortos
   - Evita caracteres especiales
   - Sé consistente (ej: siempre en mayúscula la primera letra)

3. **Categorías vs Transacciones:**
   - Primero crea las categorías
   - Luego usa esas categorías al crear transacciones

4. **Backup:**
   - Antes de ejecutar el script de eliminar duplicados, haz un backup:
     ```sql
     -- Backup de categorías
     CREATE TABLE categorias_backup AS 
     SELECT * FROM categorias;
     ```

---

## 🎉 Resumen

✅ **Problema 1 resuelto:** Ahora tienes acceso a la gestión de categorías desde el menú lateral

✅ **Problema 2 resuelto:** El componente puede crear, editar y eliminar categorías correctamente

✅ **Problema 3 resuelto:** Script SQL para eliminar categorías duplicadas

---

**Última actualización:** 15 de noviembre de 2025


