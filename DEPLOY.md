# Guía de Despliegue en Firebase

Este documento contiene las instrucciones para desplegar la aplicación de finanzas personales en Firebase.

## Prerrequisitos

1. Tener instalado Node.js (versión 18 o superior)
2. Tener instalado Firebase CLI: `npm install -g firebase-tools`
3. Estar autenticado en Firebase: `firebase login`
4. Tener un proyecto de Firebase creado (ya configurado: `finanzas-personales-b396-3209a`)

## Configuración de Variables de Entorno

Antes de desplegar las funciones, necesitas configurar las variables de entorno para la conexión a la base de datos PostgreSQL.

### Opción 1: Usando Firebase CLI

```bash
# Configurar variables de entorno para Firebase Functions
firebase functions:config:set db.host="TU_HOST_DE_POSTGRESQL"
firebase functions:config:set db.port="5432"
firebase functions:config:set db.name="finanzas_personales"
firebase functions:config:set db.user="TU_USUARIO"
firebase functions:config:set db.password="TU_PASSWORD"
firebase functions:config:set db.ssl="true"
```

**Nota:** Para Firebase Functions v2+, usa `firebase functions:secrets:set` en lugar de `config:set`.

### Opción 2: Usando Firebase Console

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Selecciona tu proyecto
3. Ve a Functions > Config
4. Configura las variables de entorno necesarias

### Opción 3: Usando Secret Manager (Recomendado para producción)

```bash
# Crear secretos usando Firebase CLI
firebase functions:secrets:set DB_HOST
firebase functions:secrets:set DB_PORT
firebase functions:secrets:set DB_NAME
firebase functions:secrets:set DB_USER
firebase functions:secrets:set DB_PASSWORD
firebase functions:secrets:set DB_SSL
```

Luego actualiza `backend-finanzas/functions/db/connection.js` para usar secrets:

```javascript
const functions = require('firebase-functions');
const { defineSecret } = require('firebase-functions/params');

const dbHost = defineSecret('DB_HOST');
const dbPort = defineSecret('DB_PORT');
// ... etc
```

## Proceso de Despliegue

### Método 1: Usando el script deploy.sh (Linux/Mac)

```bash
chmod +x deploy.sh
./deploy.sh
```

### Método 2: Manual (Windows)

```powershell
# 1. Construir el frontend
cd frontend-finanzas
npm run build
cd ..

# 2. Instalar dependencias de Firebase Functions
cd backend-finanzas/functions
npm install
cd ../..

# 3. Desplegar a Firebase
firebase deploy
```

### Método 3: Desplegar solo funciones o hosting

```bash
# Solo desplegar funciones
firebase deploy --only functions

# Solo desplegar hosting (frontend)
firebase deploy --only hosting

# Desplegar ambos
firebase deploy --only functions,hosting
```

## Estructura del Proyecto

- `frontend-finanzas/dist/` - Archivos estáticos del frontend (generados con `npm run build`)
- `backend-finanzas/functions/` - Código de Firebase Functions
- `firebase.json` - Configuración de Firebase
- `.firebaserc` - Configuración del proyecto de Firebase

## URLs después del despliegue

- **Frontend:** `https://finanzas-personales-b396-3209a.web.app` o `https://finanzas-personales-b396-3209a.firebaseapp.com`
- **API Backend:** `https://us-central1-finanzas-personales-b396-3209a.cloudfunctions.net/api`

## Verificar el despliegue

1. **Frontend:** Abre la URL del hosting en tu navegador
2. **API:** Prueba el endpoint de test:
   ```
   https://us-central1-finanzas-personales-b396-3209a.cloudfunctions.net/api/test-db
   ```

## Solución de Problemas

### Error: "Function failed on loading user code"
- Verifica que todas las rutas usen `require` en lugar de `import`
- Asegúrate de que `package.json` no tenga `"type": "module"`

### Error de conexión a la base de datos
- Verifica que las variables de entorno estén configuradas correctamente
- Si usas una base de datos en la nube, asegúrate de permitir conexiones desde la IP de Firebase Functions
- Para bases de datos locales, considera usar un túnel como ngrok o desplegar la BD en la nube

### Error: "Module not found"
- Ejecuta `npm install` en `backend-finanzas/functions/`
- Verifica que todas las rutas estén en la carpeta `routes/`

## Comandos útiles

```bash
# Ver logs de las funciones
firebase functions:log

# Ver logs en tiempo real
firebase functions:log --only api

# Probar funciones localmente
cd backend-finanzas/functions
npm run serve

# Iniciar emuladores completos
firebase emulators:start
```

## Notas importantes

- El frontend se construye automáticamente antes del despliegue
- Las variables de entorno deben configurarse antes del primer despliegue
- Si cambias variables de entorno, necesitas volver a desplegar las funciones
- Firebase Functions tiene un timeout de 60 segundos por defecto (configurable hasta 540 segundos)





