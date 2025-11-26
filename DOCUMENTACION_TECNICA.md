# 📚 Documentación Técnica - Sistema de Finanzas Personales

## 📋 Índice
1. [Descripción General](#descripción-general)
2. [Arquitectura del Sistema](#arquitectura-del-sistema)
3. [Estructura de Directorios](#estructura-de-directorios)
4. [Frontend - React](#frontend---react)
5. [Backend - Node.js + Express](#backend---nodejs--express)
6. [Base de Datos](#base-de-datos)
7. [Flujo de Autenticación](#flujo-de-autenticación)
8. [Flujo de Datos](#flujo-de-datos)
9. [Componentes Principales](#componentes-principales)
10. [Deployment](#deployment)

---

## 1. Descripción General

Sistema web para la gestión de finanzas personales que permite a los usuarios:
- ✅ Registrar ingresos y egresos
- ✅ Gestionar categorías personalizadas
- ✅ Controlar deudas y cuotas mensuales
- ✅ Crear y monitorear presupuestos
- ✅ Visualizar reportes y gráficos financieros
- ✅ Gestionar perfil de usuario

### Stack Tecnológico

**Frontend:**
- React 18 + Vite
- React Router DOM (navegación)
- Context API (estado global)
- Chart.js (gráficos)
- Bootstrap 5 + CSS personalizado
- Axios (peticiones HTTP)

**Backend:**
- Node.js + Express
- Firebase Functions (serverless)
- PostgreSQL (base de datos)

**Autenticación:**
- Firebase Authentication

**Deployment:**
- Firebase Hosting (frontend)
- Firebase Functions (backend)

---

## 2. Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENTE (Browser)                     │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              React Application (Vite)                 │  │
│  │                                                        │  │
│  │  - Components                                         │  │
│  │  - Pages                                              │  │
│  │  - Context API (Estado Global)                        │  │
│  │  - React Router (Navegación)                          │  │
│  └──────────────────────────────────────────────────────┘  │
│                            ↓ ↑                              │
│                     Axios HTTP Requests                      │
└─────────────────────────────────────────────────────────────┘
                             ↓ ↑
┌─────────────────────────────────────────────────────────────┐
│                  FIREBASE AUTHENTICATION                     │
│                   (Gestión de Usuarios)                      │
└─────────────────────────────────────────────────────────────┘
                             ↓ ↑
┌─────────────────────────────────────────────────────────────┐
│              FIREBASE FUNCTIONS (Backend API)                │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                Express.js Server                      │  │
│  │                                                        │  │
│  │  Rutas:                                               │  │
│  │  - /usuarios                                          │  │
│  │  - /categorias                                        │  │
│  │  - /transacciones                                     │  │
│  │  - /deudas                                            │  │
│  │  - /presupuestos                                      │  │
│  │  - /perfil                                            │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                             ↓ ↑
┌─────────────────────────────────────────────────────────────┐
│                  BASE DE DATOS PostgreSQL                    │
│                                                              │
│  Tablas:                                                     │
│  - usuarios                                                  │
│  - categorias                                                │
│  - transacciones                                             │
│  - deudas                                                    │
│  - presupuestos                                              │
│  - perfil_usuario                                            │
│  - usuarios_grupo                                            │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. Estructura de Directorios

### 📁 Frontend (`frontend-finanzas/`)

```
frontend-finanzas/
├── src/
│   ├── api/                      # Configuración de Axios
│   │   └── axiosInstance.js      # Cliente HTTP configurado
│   │
│   ├── assets/                   # Recursos estáticos (imágenes, iconos)
│   │
│   ├── components/               # Componentes reutilizables
│   │   ├── GestionCategorias.jsx # CRUD de categorías
│   │   ├── LoginForm.jsx         # Formulario de login
│   │   ├── Navbar.jsx            # Barra de navegación pública
│   │   ├── PrivateRoute.jsx      # HOC para rutas protegidas
│   │   ├── ResumenFinanciero.jsx # Resumen de finanzas
│   │   ├── RadiografiaDeudas.jsx # Visualización de deudas
│   │   ├── Sidebar/              # Menú lateral del área privada
│   │   │   ├── Sidebar.jsx
│   │   │   └── Sidebar.css
│   │   └── TransaccionForm/      # Formulario de transacciones
│   │       ├── TransaccionForm.jsx
│   │       └── TransaccionForm.css
│   │
│   ├── config/                   # Configuraciones
│   │   └── env.js                # Variables de entorno
│   │
│   ├── context/                  # Context API (Estado Global)
│   │   ├── AuthContext.jsx       # Contexto de autenticación
│   │   └── FinanzasContext.jsx   # Contexto de datos financieros
│   │
│   ├── hooks/                    # Custom Hooks
│   │   ├── useAuth.js            # Hook de autenticación
│   │   └── useFinanzas.js        # Hook de datos financieros
│   │
│   ├── layouts/                  # Layouts de la aplicación
│   │   ├── AdminLayout.jsx       # Layout del área privada (con Sidebar)
│   │   └── PublicLayout.jsx      # Layout del área pública (con Navbar)
│   │
│   ├── pages/                    # Páginas principales
│   │   ├── Dashboard.jsx         # Panel principal (resumen)
│   │   ├── Home.jsx              # Página de inicio (landing)
│   │   ├── Login.jsx             # Página de login
│   │   ├── Perfil.jsx            # Gestión de perfil de usuario
│   │   ├── Reportes.jsx          # Reportes y gráficos
│   │   ├── Deudas/
│   │   │   ├── Deudas.jsx
│   │   │   └── Deudas.css
│   │   ├── Presupuestos/
│   │   │   ├── Presupuestos.jsx
│   │   │   └── Presupuestos.css
│   │   └── Transacciones/
│   │       ├── TransaccionesPage.jsx
│   │       └── Transacciones.css
│   │
│   ├── utils/                    # Funciones utilitarias
│   │   └── fechas.js             # Manipulación de fechas
│   │
│   ├── firebase.js               # Configuración de Firebase
│   ├── App.jsx                   # Componente principal (rutas)
│   ├── main.jsx                  # Punto de entrada
│   └── index.css                 # Estilos globales
│
├── public/                       # Archivos públicos
├── dist/                         # Build de producción
├── package.json                  # Dependencias del frontend
└── vite.config.js                # Configuración de Vite
```

### 📁 Backend (`backend-finanzas/`)

```
backend-finanzas/
├── functions/                    # Firebase Functions
│   ├── db/                       # Conexión a base de datos
│   │   └── connection.js         # Pool de PostgreSQL
│   │
│   ├── routes/                   # Rutas de la API
│   │   ├── usuarios.js           # CRUD usuarios
│   │   ├── categorias.js         # CRUD categorías
│   │   ├── transacciones.js      # CRUD transacciones
│   │   ├── deudas.js             # CRUD deudas
│   │   ├── presupuestos.js       # CRUD presupuestos
│   │   ├── perfilUsuario.js      # CRUD perfil
│   │   └── usuarios_grupo.js     # CRUD grupos (futuro)
│   │
│   ├── index.js                  # Punto de entrada (Express app)
│   ├── package.json              # Dependencias del backend
│   └── VARIABLES_ENV.md          # Documentación de variables
│
└── db/                           # Scripts de base de datos
    └── connection.js             # Conexión local
```

### 📁 Base de Datos (`bd/`)

```
bd/
├── Finanzas personales.sql       # Script inicial de creación
├── actualizar_base_datos.sql     # Script de actualización
├── verificar_y_crear_tablas.sql  # Verificación de tablas
└── ER Finanzas personales.png    # Diagrama ER
```

---

## 4. Frontend - React

### 4.1 Punto de Entrada (`main.jsx`)

```jsx
// El punto de entrada de la aplicación
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

### 4.2 App.jsx - Configuración de Rutas

**Ubicación:** `frontend-finanzas/src/App.jsx`

**Función:** Define todas las rutas de la aplicación y su estructura.

**Estructura:**
```jsx
<BrowserRouter>
  <FinanzasProvider>              // Proveedor de estado global
    <Routes>
      {/* Rutas Públicas */}
      <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
      <Route path="/login" element={<PublicLayout><Login /></PublicLayout>} />
      
      {/* Rutas Privadas (requieren autenticación) */}
      <Route path="/dashboard" element={
        <PrivateRoute>            // Protección de ruta
          <AdminLayout>           // Layout con Sidebar
            <Dashboard />
          </AdminLayout>
        </PrivateRoute>
      } />
      
      {/* Más rutas privadas... */}
    </Routes>
  </FinanzasProvider>
</BrowserRouter>
```

**Tipos de Rutas:**

1. **Rutas Públicas** (sin autenticación):
   - `/` - Página de inicio (Home)
   - `/login` - Inicio de sesión

2. **Rutas Privadas** (requieren autenticación):
   - `/dashboard` - Panel principal
   - `/transacciones` - Gestión de ingresos/egresos
   - `/deudas` - Gestión de deudas
   - `/presupuestos` - Gestión de presupuestos
   - `/categorias` - Gestión de categorías
   - `/perfil` - Perfil del usuario
   - `/reportes` - Reportes y gráficos

---

### 4.3 Context API - Estado Global

#### FinanzasContext (`context/FinanzasContext.jsx`)

**Función:** Gestiona el estado global de la aplicación y la sincronización con el backend.

**Estado que maneja:**
```javascript
- firebaseUser     // Usuario de Firebase Authentication
- usuarioDB        // Usuario sincronizado con PostgreSQL
- transacciones    // Array de transacciones del usuario
- categorias       // Array de categorías disponibles
- deudas           // Array de deudas del usuario
- perfil           // Perfil del usuario
- loading          // Estado de carga
```

**Funciones principales:**
```javascript
// Sincronización
sincronizarUsuario()     // Sincroniza Firebase user con PostgreSQL

// Transacciones
cargarTransacciones()
agregarTransaccion()
actualizarTransaccion()
eliminarTransaccion()

// Deudas
cargarDeudas()
agregarDeuda()
actualizarDeuda()
eliminarDeuda()

// Categorías
cargarCategorias()

// Perfil
cargarPerfil()
crearPerfil()
actualizarPerfil()
```

**Valores computados:**
```javascript
// Transacciones analíticas (incluye cuotas de deudas como egresos)
transaccionesAnaliticas = useMemo(() => {
  return [
    ...transacciones,
    ...deudas.map(deuda => ({ ...transforma en egreso... }))
  ]
}, [transacciones, deudas])

// Total de cuotas mensuales de deudas
totalCuotasDeudas = useMemo(() => 
  deudas.reduce((sum, deuda) => sum + deuda.cuota_mensual, 0)
, [deudas])
```

**Ciclo de vida:**
```
1. Usuario inicia sesión (Firebase Auth)
   ↓
2. onAuthStateChanged detecta el cambio
   ↓
3. sincronizarUsuario() envía datos a PostgreSQL
   ↓
4. Carga en paralelo:
   - cargarTransacciones()
   - cargarCategorias()
   - cargarPerfil()
   - cargarDeudas()
   ↓
5. Estado global actualizado
   ↓
6. Componentes re-renderizan con nueva data
```

---

### 4.4 Layouts

#### PublicLayout (`layouts/PublicLayout.jsx`)

**Función:** Layout para páginas públicas (Home, Login).

**Estructura:**
```jsx
<div>
  <Navbar />              // Barra de navegación pública
  <main>
    {children}           // Contenido de la página
  </main>
  <footer>              // Pie de página
    © 2025 Finanzas Personales
  </footer>
</div>
```

#### AdminLayout (`layouts/AdminLayout.jsx`)

**Función:** Layout para páginas privadas con menú lateral.

**Características:**
- Sidebar colapsable
- Responsive (se oculta en móvil)
- Botón hamburguesa para móviles
- Ajuste automático del contenido

**Estructura:**
```jsx
<div className="d-flex">
  <Sidebar isOpen={isSidebarOpen} />     // Menú lateral
  
  <div className="flex-grow-1">
    <button className="d-lg-none">      // Botón móvil
      <FaBars />
    </button>
    
    <div>
      {children}                         // Contenido de la página
    </div>
  </div>
</div>
```

---

### 4.5 Componentes de Protección

#### PrivateRoute (`components/PrivateRoute.jsx`)

**Función:** Protege rutas que requieren autenticación.

**Lógica:**
```javascript
1. Verifica estado de autenticación con Firebase
2. Si loading → Muestra "Verificando sesión..."
3. Si NO autenticado → Redirige a /login
4. Si autenticado → Renderiza el componente hijo
```

**Código simplificado:**
```jsx
export default function PrivateRoute({ children }) {
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsAuthenticated(!!user)
      setLoading(false)
    })
    return () => unsubscribe()
  }, [])

  if (loading) return <div>Verificando sesión...</div>
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return children
}
```

---

### 4.6 API Client (Axios)

#### axiosInstance.js (`api/axiosInstance.js`)

**Función:** Cliente HTTP configurado para comunicarse con el backend.

**Configuración:**
```javascript
// Selecciona URL según el entorno
const API_URL = import.meta.env.PROD 
  ? `https://us-central1-${projectId}.cloudfunctions.net/api`  // Producción
  : "http://localhost:4000"                                    // Desarrollo

const API = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" }
})
```

**Uso en componentes:**
```javascript
import API from '../api/axiosInstance'

// GET
const response = await API.get('/transacciones/usuario/1')

// POST
await API.post('/transacciones', { monto: 100, tipo: 'ingreso' })

// PUT
await API.put('/transacciones/1', { monto: 150 })

// DELETE
await API.delete('/transacciones/1')
```

---

## 5. Backend - Node.js + Express

### 5.1 Estructura del Servidor

#### index.js (`backend-finanzas/functions/index.js`)

**Función:** Punto de entrada del backend, configura Express y registra las rutas.

**Estructura:**
```javascript
const functions = require('firebase-functions')
const express = require('express')
const cors = require('cors')

const app = express()
app.use(cors())                  // Habilita CORS
app.use(express.json())          // Parsea JSON

// Registro de rutas
app.use('/categorias', categoriasRoutes)
app.use('/transacciones', transaccionesRoutes)
app.use('/deudas', deudasRoutes)
app.use('/usuarios', usuariosRoutes)
app.use('/presupuestos', presupuestosRoutes)
app.use('/perfil', perfilUsuarioRoutes)
app.use('/usuarios-grupo', usuariosGrupoRoutes)

// Exportar como Firebase Function
exports.api = functions.https.onRequest(app)
```

---

### 5.2 Rutas de la API

#### Usuarios (`routes/usuarios.js`)

**Endpoints:**
```
POST   /usuarios              // Crear/sincronizar usuario
GET    /usuarios/:id          // Obtener usuario por ID
GET    /usuarios              // Listar todos los usuarios
PUT    /usuarios/:id          // Actualizar usuario
DELETE /usuarios/:id          // Eliminar usuario
```

**Flujo de sincronización:**
```javascript
POST /usuarios
Body: {
  uid_firebase: "firebase_uid_123",
  nombre: "Juan Pérez",
  correo: "juan@email.com"
}

Respuesta: {
  usuario: {
    id: 1,
    uid_firebase: "firebase_uid_123",
    nombre: "Juan Pérez",
    correo: "juan@email.com"
  }
}
```

#### Categorías (`routes/categorias.js`)

**Endpoints:**
```
GET    /categorias            // Listar todas las categorías
POST   /categorias            // Crear categoría
PUT    /categorias/:id        // Actualizar categoría
DELETE /categorias/:id        // Eliminar categoría
```

#### Transacciones (`routes/transacciones.js`)

**Endpoints:**
```
GET    /transacciones/usuario/:usuario_id   // Listar transacciones del usuario
POST   /transacciones                       // Crear transacción
PUT    /transacciones/:id                   // Actualizar transacción
DELETE /transacciones/:id                   // Eliminar transacción
```

**Ejemplo de transacción:**
```javascript
POST /transacciones
Body: {
  usuario_id: 1,
  categoria_id: 5,
  monto: 250.50,
  descripcion: "Compra en supermercado",
  fecha: "2025-01-15",
  tipo: "egreso"
}
```

#### Deudas (`routes/deudas.js`)

**Endpoints:**
```
GET    /deudas/usuario/:usuario_id   // Listar deudas del usuario
POST   /deudas                       // Crear deuda
PUT    /deudas/:id                   // Actualizar deuda
DELETE /deudas/:id                   // Eliminar deuda
```

**Estructura de deuda:**
```javascript
{
  nombre: "Préstamo bancario",
  monto_total: 10000,
  monto_restante: 8000,
  cuota_mensual: 500,
  fecha_inicio: "2025-01-01",
  fecha_vencimiento: "2027-01-01"
}
```

#### Presupuestos (`routes/presupuestos.js`)

**Endpoints:**
```
GET    /presupuestos/usuario/:usuario_id   // Listar presupuestos del usuario
POST   /presupuestos                       // Crear presupuesto
PUT    /presupuestos/:id                   // Actualizar presupuesto
DELETE /presupuestos/:id                   // Eliminar presupuesto
```

#### Perfil (`routes/perfilUsuario.js`)

**Endpoints:**
```
GET    /perfil/:usuario_id    // Obtener perfil del usuario
POST   /perfil                // Crear perfil
PUT    /perfil/:usuario_id    // Actualizar perfil
```

---

### 5.3 Conexión a Base de Datos

#### connection.js (`functions/db/connection.js`)

**Función:** Establece el pool de conexiones con PostgreSQL.

```javascript
const { Pool } = require('pg')

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: {
    rejectUnauthorized: false
  }
})

module.exports = { pool }
```

**Uso en las rutas:**
```javascript
const { pool } = require('../db/connection')

router.get('/transacciones/usuario/:usuario_id', async (req, res) => {
  try {
    const { usuario_id } = req.params
    const result = await pool.query(
      'SELECT * FROM transacciones WHERE usuario_id = $1',
      [usuario_id]
    )
    res.json(result.rows)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})
```

---

## 6. Base de Datos

### 6.1 Esquema de la Base de Datos

#### Tabla: `usuarios`
```sql
CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  uid_firebase VARCHAR(255) UNIQUE NOT NULL,
  nombre VARCHAR(100),
  correo VARCHAR(100) UNIQUE,
  fecha_registro TIMESTAMP DEFAULT NOW()
);
```

#### Tabla: `categorias`
```sql
CREATE TABLE categorias (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  tipo VARCHAR(20) CHECK (tipo IN ('ingreso', 'egreso')),
  fecha_creacion TIMESTAMP DEFAULT NOW()
);
```

#### Tabla: `transacciones`
```sql
CREATE TABLE transacciones (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
  categoria_id INTEGER REFERENCES categorias(id) ON DELETE SET NULL,
  monto DECIMAL(10, 2) NOT NULL,
  descripcion TEXT,
  fecha DATE NOT NULL,
  tipo VARCHAR(20) CHECK (tipo IN ('ingreso', 'egreso')),
  fecha_registro TIMESTAMP DEFAULT NOW()
);
```

#### Tabla: `deudas`
```sql
CREATE TABLE deudas (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
  nombre VARCHAR(200) NOT NULL,
  monto_total DECIMAL(10, 2) NOT NULL,
  monto_restante DECIMAL(10, 2),
  cuota_mensual DECIMAL(10, 2),
  fecha_inicio DATE,
  fecha_vencimiento DATE,
  estado VARCHAR(20) DEFAULT 'activa',
  fecha_registro TIMESTAMP DEFAULT NOW()
);
```

#### Tabla: `presupuestos`
```sql
CREATE TABLE presupuestos (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
  categoria_id INTEGER REFERENCES categorias(id) ON DELETE CASCADE,
  monto_limite DECIMAL(10, 2) NOT NULL,
  periodo VARCHAR(20) DEFAULT 'mensual',
  mes INTEGER,
  anio INTEGER,
  fecha_creacion TIMESTAMP DEFAULT NOW()
);
```

#### Tabla: `perfil_usuario`
```sql
CREATE TABLE perfil_usuario (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER UNIQUE REFERENCES usuarios(id) ON DELETE CASCADE,
  telefono VARCHAR(20),
  direccion TEXT,
  fecha_nacimiento DATE,
  ocupacion VARCHAR(100),
  salario_mensual DECIMAL(10, 2),
  fecha_actualizacion TIMESTAMP DEFAULT NOW()
);
```

---

### 6.2 Relaciones

```
usuarios (1) ──────── (N) transacciones
usuarios (1) ──────── (N) deudas
usuarios (1) ──────── (N) presupuestos
usuarios (1) ──────── (1) perfil_usuario

categorias (1) ─────── (N) transacciones
categorias (1) ─────── (N) presupuestos
```

---

## 7. Flujo de Autenticación

### 7.1 Proceso de Login

```
1. Usuario ingresa email y contraseña en LoginForm.jsx
   ↓
2. Firebase Authentication verifica credenciales
   ↓
3. Si es correcto → Firebase retorna user con uid
   ↓
4. onAuthStateChanged (en FinanzasContext) detecta el cambio
   ↓
5. sincronizarUsuario() envía datos a PostgreSQL:
   POST /usuarios {
     uid_firebase: "firebase_uid",
     nombre: "Usuario",
     correo: "email@example.com"
   }
   ↓
6. Backend busca usuario por uid_firebase:
   - Si existe → Retorna usuario
   - Si no existe → Crea usuario y retorna
   ↓
7. Frontend guarda usuarioDB en contexto
   ↓
8. Carga datos iniciales en paralelo:
   - cargarTransacciones()
   - cargarCategorias()
   - cargarDeudas()
   - cargarPerfil()
   ↓
9. Usuario autenticado y con datos cargados
   ↓
10. Redirige a /dashboard
```

### 7.2 Protección de Rutas

```
Usuario intenta acceder a /dashboard
   ↓
<PrivateRoute> verifica autenticación
   ↓
¿Usuario autenticado en Firebase?
   ├─ SÍ  → Renderiza <Dashboard />
   └─ NO  → <Navigate to="/login" />
```

---

## 8. Flujo de Datos

### 8.1 Ejemplo: Crear una Transacción

```
┌──────────────────────────────────────────────────────────┐
│ 1. Usuario completa formulario en TransaccionForm.jsx   │
│    - Monto: 150                                           │
│    - Tipo: egreso                                         │
│    - Categoría: Alimentación                              │
│    - Fecha: 2025-01-15                                    │
└──────────────────────────────────────────────────────────┘
                        ↓
┌──────────────────────────────────────────────────────────┐
│ 2. Llama a agregarTransaccion() del contexto             │
│    agregarTransaccion({                                   │
│      usuario_id: 1,                                       │
│      categoria_id: 5,                                     │
│      monto: 150,                                          │
│      tipo: 'egreso',                                      │
│      fecha: '2025-01-15'                                  │
│    })                                                     │
└──────────────────────────────────────────────────────────┘
                        ↓
┌──────────────────────────────────────────────────────────┐
│ 3. Envía petición HTTP                                    │
│    POST http://localhost:4000/transacciones              │
│    Body: { ...datos }                                     │
└──────────────────────────────────────────────────────────┘
                        ↓
┌──────────────────────────────────────────────────────────┐
│ 4. Backend recibe en routes/transacciones.js             │
│    router.post('/', async (req, res) => {                │
│      const result = await pool.query(INSERT INTO...)     │
│      res.json(result.rows[0])                            │
│    })                                                     │
└──────────────────────────────────────────────────────────┘
                        ↓
┌──────────────────────────────────────────────────────────┐
│ 5. PostgreSQL inserta el registro                        │
│    INSERT INTO transacciones VALUES (...)                │
│    RETURNING *                                            │
└──────────────────────────────────────────────────────────┘
                        ↓
┌──────────────────────────────────────────────────────────┐
│ 6. Backend retorna la transacción creada                 │
│    res.json({ id: 123, monto: 150, ... })               │
└──────────────────────────────────────────────────────────┘
                        ↓
┌──────────────────────────────────────────────────────────┐
│ 7. Frontend recarga todas las transacciones              │
│    await cargarTransacciones(usuarioDB.id)               │
└──────────────────────────────────────────────────────────┘
                        ↓
┌──────────────────────────────────────────────────────────┐
│ 8. Context actualiza estado                              │
│    setTransacciones([...nuevasTransacciones])            │
└──────────────────────────────────────────────────────────┘
                        ↓
┌──────────────────────────────────────────────────────────┐
│ 9. Componentes que usan transacciones se re-renderizan   │
│    - TransaccionesPage.jsx                                │
│    - Dashboard.jsx                                        │
│    - Reportes.jsx                                         │
└──────────────────────────────────────────────────────────┘
```

---

## 9. Componentes Principales

### 9.1 Dashboard.jsx

**Ubicación:** `frontend-finanzas/src/pages/Dashboard.jsx`

**Función:** Página principal del área privada. Muestra resumen financiero.

**Datos que muestra:**
- Total ingresos (últimos 30 días)
- Total egresos (últimos 30 días)
- Balance actual
- Tasa de ahorro
- Gráfico de evolución (12 meses)
- Distribución de gastos por categoría (donut chart)

**Datos que usa del contexto:**
```javascript
const { 
  usuarioDB, 
  transaccionesAnaliticas,  // Incluye transacciones + cuotas de deudas
  categorias,
  totalCuotasDeudas 
} = useContext(FinanzasContext)
```

**Cálculos principales:**
```javascript
// Filtrar últimos 30 días
const transaccionesMes = transaccionesAnaliticas.filter(t => 
  fecha >= hace30Dias
)

// Sumar ingresos y egresos
const ingresos = transaccionesMes
  .filter(t => t.tipo === 'ingreso')
  .reduce((sum, t) => sum + t.monto, 0)

const egresos = transaccionesMes
  .filter(t => t.tipo === 'egreso')
  .reduce((sum, t) => sum + t.monto, 0)

// Calcular balance
const saldo = ingresos - egresos

// Calcular tasa de ahorro
const tasaAhorro = (saldo / ingresos) * 100
```

---

### 9.2 TransaccionesPage.jsx

**Ubicación:** `frontend-finanzas/src/pages/Transacciones/TransaccionesPage.jsx`

**Función:** CRUD completo de transacciones (ingresos y egresos).

**Funcionalidades:**
- ✅ Listar transacciones
- ✅ Filtrar por tipo (ingreso/egreso)
- ✅ Filtrar por categoría
- ✅ Filtrar por rango de fechas
- ✅ Crear nueva transacción
- ✅ Editar transacción existente
- ✅ Eliminar transacción

**Componentes hijos:**
- `TransaccionForm` - Formulario de creación/edición

---

### 9.3 Deudas.jsx

**Ubicación:** `frontend-finanzas/src/pages/Deudas/Deudas.jsx`

**Función:** Gestión de deudas y visualización de cuotas mensuales.

**Funcionalidades:**
- ✅ Registrar nuevas deudas
- ✅ Ver listado de deudas activas
- ✅ Editar información de deudas
- ✅ Marcar deudas como pagadas
- ✅ Eliminar deudas
- ✅ Visualización de radiografía de deudas

**Datos que maneja:**
```javascript
{
  nombre: "Préstamo bancario",
  monto_total: 10000,
  monto_restante: 7500,
  cuota_mensual: 500,
  fecha_inicio: "2024-01-01",
  fecha_vencimiento: "2026-01-01",
  estado: "activa"
}
```

**Componente hijo:**
- `RadiografiaDeudas` - Visualización gráfica de deudas

---

### 9.4 Presupuestos.jsx

**Ubicación:** `frontend-finanzas/src/pages/Presupuestos/Presupuestos.jsx`

**Función:** Definir límites de gasto por categoría y monitorear avance.

**Funcionalidades:**
- ✅ Crear presupuesto por categoría
- ✅ Ver progreso del presupuesto
- ✅ Alertas cuando se excede el límite
- ✅ Editar presupuestos
- ✅ Eliminar presupuestos

**Cálculo del progreso:**
```javascript
// Gastos actuales en la categoría
const gastosActuales = transacciones
  .filter(t => t.categoria_id === presupuesto.categoria_id)
  .filter(t => t.tipo === 'egreso')
  .reduce((sum, t) => sum + t.monto, 0)

// Porcentaje de uso
const porcentajeUso = (gastosActuales / presupuesto.monto_limite) * 100

// Estado visual
if (porcentajeUso >= 100) → Alerta roja
else if (porcentajeUso >= 80) → Alerta amarilla
else → Verde (OK)
```

---

### 9.5 Reportes.jsx

**Ubicación:** `frontend-finanzas/src/pages/Reportes.jsx`

**Función:** Visualización avanzada de datos financieros con gráficos.

**Gráficos que incluye:**
- 📊 Evolución de ingresos y egresos (líneas)
- 🥧 Distribución de gastos por categoría (donut)
- 📈 Comparativa mensual
- 📉 Tendencias

**Librerías usadas:**
- Chart.js + react-chartjs-2

---

### 9.6 GestionCategorias.jsx

**Ubicación:** `frontend-finanzas/src/components/GestionCategorias.jsx`

**Función:** CRUD de categorías personalizadas.

**Funcionalidades:**
- ✅ Crear categorías de ingreso o egreso
- ✅ Editar categorías existentes
- ✅ Eliminar categorías
- ✅ Crear categorías básicas predefinidas

**Categorías básicas:**
```javascript
Ingresos: Salario, Freelance, Inversiones, Ventas
Egresos: Alimentación, Transporte, Vivienda, Entretenimiento, 
         Salud, Educación, Servicios, Compras
```

---

### 9.7 Perfil.jsx

**Ubicación:** `frontend-finanzas/src/pages/Perfil.jsx`

**Función:** Gestión de información personal del usuario.

**Datos del perfil:**
```javascript
{
  telefono: "555-1234",
  direccion: "Calle Principal 123",
  fecha_nacimiento: "1990-01-15",
  ocupacion: "Desarrollador",
  salario_mensual: 5000
}
```

---

## 10. Deployment

### 10.1 Configuración de Firebase

**Archivo:** `firebase.json`
```json
{
  "hosting": {
    "public": "frontend-finanzas/dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  },
  "functions": {
    "source": "backend-finanzas/functions",
    "runtime": "nodejs18"
  }
}
```

---

### 10.2 Scripts de Deployment

#### Script PowerShell (`deploy.ps1`)

```powershell
# 1. Build del frontend
cd frontend-finanzas
npm run build

# 2. Deploy a Firebase
cd ..
firebase deploy --only hosting,functions
```

#### Script Bash (`deploy.sh`)

```bash
#!/bin/bash
# 1. Build del frontend
cd frontend-finanzas
npm run build

# 2. Deploy a Firebase
cd ..
firebase deploy --only hosting,functions
```

---

### 10.3 Variables de Entorno

#### Frontend (`.env`)
```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

#### Backend (Firebase Functions)
```bash
firebase functions:config:set \
  db.host="..." \
  db.port="5432" \
  db.user="..." \
  db.password="..." \
  db.name="..."
```

---

## 11. Flujo Completo de la Aplicación

### Desde el Login hasta ver el Dashboard

```
┌─────────────────────────────────────────────────────────────┐
│ PASO 1: Usuario abre la aplicación                          │
│ URL: https://tu-app.web.app/                                │
└─────────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────────┐
│ PASO 2: App.jsx carga                                        │
│ - Envuelve todo en <FinanzasProvider>                       │
│ - FinanzasContext se inicializa                             │
│ - onAuthStateChanged() escucha cambios en autenticación     │
└─────────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────────┐
│ PASO 3: React Router evalúa la ruta "/"                     │
│ - Renderiza <PublicLayout><Home /></PublicLayout>          │
│ - Home.jsx muestra landing page con botón "Iniciar Sesión" │
└─────────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────────┐
│ PASO 4: Usuario hace clic en "Iniciar Sesión"               │
│ - Navega a /login                                            │
│ - Renderiza <PublicLayout><Login /></PublicLayout>         │
└─────────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────────┐
│ PASO 5: Usuario ingresa credenciales en LoginForm           │
│ - Email: usuario@example.com                                 │
│ - Password: ********                                         │
│ - Hace clic en "Ingresar"                                    │
└─────────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────────┐
│ PASO 6: Firebase Authentication verifica credenciales       │
│ - signInWithEmailAndPassword(auth, email, password)         │
│ - Si es correcto → Firebase retorna user object             │
└─────────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────────┐
│ PASO 7: onAuthStateChanged detecta cambio                   │
│ - FinanzasContext recibe el user de Firebase                │
│ - setFirebaseUser(user)                                     │
│ - Llama a sincronizarUsuario(user)                          │
└─────────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────────┐
│ PASO 8: sincronizarUsuario() contacta al backend            │
│ POST /usuarios                                               │
│ {                                                            │
│   uid_firebase: "firebase_uid_abc123",                      │
│   nombre: "Juan Pérez",                                     │
│   correo: "usuario@example.com"                             │
│ }                                                            │
└─────────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────────┐
│ PASO 9: Backend procesa en routes/usuarios.js               │
│ - Busca usuario por uid_firebase en PostgreSQL              │
│ - Si existe → Retorna usuario                                │
│ - Si no existe → Crea usuario y retorna                      │
└─────────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────────┐
│ PASO 10: Frontend recibe usuarioDB                           │
│ - setUsuarioDB({ id: 1, nombre: "Juan Pérez", ... })       │
└─────────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────────┐
│ PASO 11: Carga inicial de datos (en paralelo)               │
│ await Promise.all([                                          │
│   cargarTransacciones(usuarioDB.id),  → GET /transacciones  │
│   cargarCategorias(),                 → GET /categorias     │
│   cargarPerfil(usuarioDB.id),        → GET /perfil         │
│   cargarDeudas(usuarioDB.id)          → GET /deudas         │
│ ])                                                           │
└─────────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────────┐
│ PASO 12: Estado global actualizado                          │
│ - transacciones: [...]                                       │
│ - categorias: [...]                                          │
│ - deudas: [...]                                              │
│ - perfil: {...}                                              │
│ - loading: false                                             │
└─────────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────────┐
│ PASO 13: Login exitoso → Navega a /dashboard                │
│ - navigate('/dashboard')                                     │
└─────────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────────┐
│ PASO 14: <PrivateRoute> verifica autenticación              │
│ - isAuthenticated = true ✓                                   │
│ - Permite el acceso                                          │
└─────────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────────┐
│ PASO 15: Renderiza Dashboard                                │
│ <AdminLayout>                                                │
│   <Dashboard />                                              │
│     - Muestra métricas financieras                           │
│     - Gráficos de evolución                                  │
│     - Distribución de gastos                                 │
│ </AdminLayout>                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## 12. Resumen de Tecnologías y Responsabilidades

| Capa | Tecnología | Responsabilidad |
|------|-----------|----------------|
| **Frontend** | React + Vite | Interfaz de usuario |
| **Routing** | React Router DOM | Navegación entre páginas |
| **Estado Global** | Context API | Gestión de datos compartidos |
| **HTTP Client** | Axios | Comunicación con backend |
| **UI** | Bootstrap 5 + CSS | Diseño responsive |
| **Gráficos** | Chart.js | Visualización de datos |
| **Autenticación** | Firebase Auth | Login/Logout de usuarios |
| **Backend** | Node.js + Express | API RESTful |
| **Serverless** | Firebase Functions | Hosting del backend |
| **Base de Datos** | PostgreSQL | Almacenamiento persistente |
| **Deployment** | Firebase Hosting | Despliegue del frontend |

---

## 13. Comandos Útiles

### Frontend
```bash
# Instalar dependencias
cd frontend-finanzas
npm install

# Modo desarrollo
npm run dev

# Build para producción
npm run build

# Preview del build
npm run preview
```

### Backend (Local)
```bash
# Instalar dependencias
cd backend-finanzas
npm install

# Modo desarrollo
npm start

# Test de conexión
curl http://localhost:4000/test-db
```

### Firebase
```bash
# Login
firebase login

# Iniciar emuladores locales
firebase emulators:start

# Deploy completo
firebase deploy

# Deploy solo frontend
firebase deploy --only hosting

# Deploy solo backend
firebase deploy --only functions
```

---

## 14. Troubleshooting

### Problema: Página en blanco al hacer clic en categorías

**Causa:** Ruta `/categorias` no definida en `App.jsx`

**Solución:** Agregar la ruta en `App.jsx`:
```jsx
<Route
  path="/categorias"
  element={
    <PrivateRoute>
      <AdminLayout>
        <GestionCategorias />
      </AdminLayout>
    </PrivateRoute>
  }
/>
```

### Problema: Error de CORS

**Causa:** Backend no acepta peticiones del frontend

**Solución:** Verificar que CORS esté habilitado en `functions/index.js`:
```javascript
const cors = require('cors')
app.use(cors())
```

### Problema: No se cargan las transacciones

**Posibles causas:**
1. Usuario no sincronizado en PostgreSQL
2. Error en la conexión a la base de datos
3. Token de Firebase expirado

**Debug:**
```javascript
// En FinanzasContext.jsx
console.log('Usuario DB:', usuarioDB)
console.log('Transacciones:', transacciones)
```

---

## 15. Próximas Mejoras

- [ ] Autenticación con Google/Facebook
- [ ] Grupos familiares (usuarios_grupo)
- [ ] Recordatorios de pagos
- [ ] Exportar reportes a PDF/Excel
- [ ] App móvil (React Native)
- [ ] Notificaciones push
- [ ] Modo oscuro
- [ ] Multi-idioma (i18n)

---

## 📞 Contacto y Soporte

Para cualquier duda o problema con la aplicación, revisar:
1. Este documento técnico
2. Comentarios en el código
3. Logs de la consola del navegador
4. Logs de Firebase Functions

---

**Última actualización:** 15 de noviembre de 2025
**Versión:** 1.0


