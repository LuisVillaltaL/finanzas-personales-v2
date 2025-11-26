# Configuración de Variables de Entorno para Firebase Functions

## Método Recomendado: Firebase Secrets (para producción)

Firebase Functions v2+ usa Secret Manager para almacenar información sensible.

### 1. Configurar secretos usando Firebase CLI

```bash
# Configurar cada secreto (te pedirá el valor)
firebase functions:secrets:set DB_HOST
firebase functions:secrets:set DB_PORT
firebase functions:secrets:set DB_NAME
firebase functions:secrets:set DB_USER
firebase functions:secrets:set DB_PASSWORD
firebase functions:secrets:set DB_SSL
```

Cuando te pida el valor, ingresa:
- `DB_HOST`: La dirección IP o hostname de tu base de datos PostgreSQL
- `DB_PORT`: El puerto (generalmente `5432`)
- `DB_NAME`: El nombre de tu base de datos (ej: `finanzas_personales`)
- `DB_USER`: El usuario de PostgreSQL
- `DB_PASSWORD`: La contraseña de PostgreSQL
- `DB_SSL`: `true` si tu BD requiere SSL, `false` si no

### 2. Actualizar el código para usar secrets

Si usas secrets, necesitas actualizar `backend-finanzas/functions/db/connection.js`:

```javascript
const functions = require('firebase-functions');
const { defineSecret } = require('firebase-functions/params');

const dbHost = defineSecret('DB_HOST');
const dbPort = defineSecret('DB_PORT');
const dbName = defineSecret('DB_NAME');
const dbUser = defineSecret('DB_USER');
const dbPassword = defineSecret('DB_PASSWORD');
const dbSsl = defineSecret('DB_SSL');

const { Pool } = require('pg');

const pool = new Pool({
  host: dbHost.value(),
  port: parseInt(dbPort.value() || '5432'),
  database: dbName.value(),
  user: dbUser.value(),
  password: dbPassword.value(),
  ssl: dbSsl.value() === 'true' ? { rejectUnauthorized: false } : false,
});

module.exports = { pool };
```

Y actualizar `backend-finanzas/functions/index.js` para incluir los secrets:

```javascript
exports.api = functions
  .runWith({ secrets: ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD', 'DB_SSL'] })
  .https.onRequest(app);
```

## Método Alternativo: Variables de Entorno (más simple)

Si prefieres usar variables de entorno directamente (menos seguro pero más simple):

### 1. Crear archivo `.env` en `backend-finanzas/functions/`

```env
DB_HOST=tu_host_aqui
DB_PORT=5432
DB_NAME=finanzas_personales
DB_USER=tu_usuario
DB_PASSWORD=tu_password
DB_SSL=false
```

**IMPORTANTE:** No subas este archivo a Git. Agrega `.env` a `.gitignore`.

### 2. Usar dotenv (ya está en el código actual)

El código actual usa `process.env` directamente, que funciona con:
- Variables de entorno del sistema
- Variables configuradas en Firebase Console
- Variables del archivo `.env` si instalas `dotenv`

Para usar `.env` localmente, instala dotenv:

```bash
cd backend-finanzas/functions
npm install dotenv
```

Y actualiza `db/connection.js`:

```javascript
require('dotenv').config();
const { Pool } = require('pg');
// ... resto del código
```

### 3. Configurar en Firebase Console

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Selecciona tu proyecto: `finanzas-personales-b396-3209a`
3. Ve a **Functions** > **Config**
4. Agrega las variables de entorno necesarias

## Ejemplo de valores

Si tu base de datos está en:
- **Local:** `DB_HOST=localhost`, `DB_PORT=5432`
- **Railway:** `DB_HOST=containers-us-west-xxx.railway.app`, `DB_PORT=5432`, `DB_SSL=true`
- **Render:** `DB_HOST=dpg-xxxxx-a.oregon-postgres.render.com`, `DB_PORT=5432`, `DB_SSL=true`
- **Supabase:** `DB_HOST=db.xxxxx.supabase.co`, `DB_PORT=5432`, `DB_SSL=true`
- **Google Cloud SQL:** Requiere configuración especial con Cloud SQL Proxy

## Verificar configuración

Después de configurar las variables, despliega y prueba:

```bash
firebase deploy --only functions
```

Luego prueba el endpoint:
```
https://us-central1-finanzas-personales-b396-3209a.cloudfunctions.net/api/test-db
```

Si funciona correctamente, deberías recibir la fecha/hora actual de la base de datos.

## Notas importantes

- **Secrets** son más seguros pero requieren más configuración
- **Variables de entorno** son más simples pero menos seguras
- Los valores están encriptados en Secrets pero visibles en Variables de entorno
- Para producción, usa siempre Secrets
- Para desarrollo local, puedes usar `.env` con dotenv

