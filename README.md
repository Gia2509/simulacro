# 🚀 ProjectFlow — SPA de Gestión de Proyectos

Una Single Page Application completa para gestión de proyectos internos, construida con **Vanilla JavaScript + Vite** y **json-server** como API simulada.

---

## 📁 Estructura del Proyecto

```
project-manager/
├── db.json                      ← Base de datos de json-server (usuarios + proyectos)
├── index.html                   ← HTML raíz (punto de entrada del navegador)
├── vite.config.js               ← Configuración del bundler Vite
├── package.json                 ← Dependencias y scripts npm
└── src/
    ├── main.js                  ← Entry point: solo inicializa el router
    ├── styles/
    │   └── main.css             ← Design system completo (CSS Variables, componentes)
    ├── auth/
    │   └── session.js           ← Gestión de sesión (localStorage)
    ├── api/
    │   └── client.js            ← Capa HTTP: GET/POST/PUT/PATCH/DELETE a json-server
    ├── router/
    │   └── index.js             ← Router SPA basado en hash (#) con guards
    ├── components/
    │   ├── layout.js            ← Sidebar + Topbar + estructura de página
    │   ├── modal.js             ← Modal reutilizable + diálogo de confirmación
    │   └── project-form.js      ← Formulario de crear/editar proyectos
    ├── pages/
    │   ├── login.js             ← Página de inicio de sesión
    │   ├── dashboard.js         ← Dashboard (Manager y Collaborator)
    │   ├── projects.js          ← Lista de proyectos con filtros y CRUD
    │   └── project-detail.js   ← Detalle de un proyecto
    └── utils/
        ├── toast.js             ← Notificaciones Toast
        └── helpers.js           ← Funciones de utilidad + íconos SVG
```

---

## ⚙️ Cómo levantar el proyecto

### 1. Instalar dependencias
```bash
npm install
```

### 2. Iniciar todo (API + frontend)
```bash
npm start
```

Esto lanza simultáneamente:
- **json-server** en `http://localhost:3001`
- **Vite** (frontend) en `http://localhost:5173`

### O bien, por separado:
```bash
# Solo el servidor API
npm run server

# Solo el frontend
npm run dev
```

---

## 👤 Usuarios de prueba

| Email | Contraseña | Rol |
|-------|-----------|-----|
| manager@empresa.com | manager123 | Manager |
| carlos@empresa.com | colab123 | Collaborator |
| maria@empresa.com | colab123 | Collaborator |

---

## 🔐 Sistema de Autenticación y Sesión

**Archivo:** `src/auth/session.js`

- Las credenciales se verifican contra `GET /users?email=...&password=...`
- La sesión se guarda en `localStorage` (persiste al recargar y reabrir el navegador)
- La contraseña nunca se guarda en la sesión
- Logout limpia `localStorage` y redirige al login

---

## 🧭 Router SPA

**Archivo:** `src/router/index.js`

Usa hash-routing (`#/ruta`) para navegar sin recargar:

| Hash | Página | Guard |
|------|--------|-------|
| `#/` | Dashboard | requiresAuth |
| `#/login` | Login | solo si NO autenticado |
| `#/projects` | Lista de proyectos | requiresAuth |
| `#/projects/:id` | Detalle del proyecto | requiresAuth |

**Guards implementados:**
- Sin sesión → redirige a `/login`
- Autenticado intentando ir a login → redirige a `/`
- Collaborator intentando acceder a ruta de manager → redirige a `/`

---

## 🌐 API Client

**Archivo:** `src/api/client.js`

Centraliza todas las llamadas HTTP:

```javascript
// Usuarios
getUsers()                          // GET /users
findUser(email, password)           // GET /users?email=&password=

// Proyectos
getProjects()                       // GET /projects
getProjectsByResponsible(userId)    // GET /projects?responsibleId=
getProject(id)                      // GET /projects/:id
createProject(data)                 // POST /projects
updateProject(id, data)             // PUT /projects/:id
patchProject(id, patch)             // PATCH /projects/:id (solo status)
deleteProject(id)                   // DELETE /projects/:id
```

---

## 🎭 Roles y Permisos

### Manager
- ✅ Ver todos los proyectos
- ✅ Crear proyectos (modal)
- ✅ Editar proyectos (modal)
- ✅ Eliminar proyectos (confirmación)
- ✅ Ver detalle de cualquier proyecto

### Collaborator
- ✅ Ver sus proyectos asignados (filtrado por `responsibleId`)
- ✅ Ver detalle de sus proyectos
- ✅ Actualizar el estado de sus proyectos (`PATCH`)
- ❌ No puede crear proyectos
- ❌ No puede editar/eliminar proyectos
- ❌ No puede acceder a proyectos de otros collaborators

---

## 🏗️ Arquitectura de Componentes

### `renderLayout(container, options)`
Inyecta el HTML de sidebar + topbar + contenido. Todos los eventos de navegación y logout se adjuntan aquí.

### `openModal({ title, bodyHTML, footerHTML, onMount })`
Modal reutilizable. `onMount` recibe el overlay y una función `close()` para adjuntar eventos dinámicamente.

### `openConfirm({ title, message, onConfirm })`
Diálogo de confirmación construido sobre `openModal`.

### `buildProjectForm({ project, onSubmit })`
Función async que carga usuarios de la API y genera el HTML del formulario + función `handleSubmit` con validación.

---

## 🎨 Design System

Todo el diseño vive en `src/styles/main.css` usando CSS Custom Properties:

- **Tema:** Dark mode industrial/precision
- **Fuentes:** Syne (display) + DM Sans (body)
- **Paleta:** Indigo (`#5b5bf7`) sobre fondo oscuro (`#0a0a0f`)
- **Animaciones:** fadeInUp, slideUp, slideInRight con stagger en cards
- **Componentes:** Cards, Badges, Botones, Modales, Toasts, Formularios, Tabla, Empty states

---

## 📦 Dependencias

| Paquete | Versión | Uso |
|---------|---------|-----|
| vite | ^5.0 | Dev server + bundler |
| json-server | ^0.17 | API REST simulada |
| concurrently | ^8.2 | Lanzar ambos procesos juntos |

> Sin dependencias en producción (Vanilla JS puro).
