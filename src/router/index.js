/**
 * router/index.js
 * Router SPA basado en hash (#).
 * Gestiona la navegación sin recargar la página.
 * Protege rutas según autenticación y rol.
 */

import { isAuthenticated, isManager } from '../auth/session.js';
import { renderLogin } from '../pages/login.js';
import { renderDashboard } from '../pages/dashboard.js';
import { renderProjects } from '../pages/projects.js';
import { renderProjectDetail } from '../pages/project-detail.js';

// ==================== DEFINICIÓN DE RUTAS ====================
// Cada ruta tiene: path, page (función render), requiresAuth, requiresManager
const routes = [
  {
    path: '/',
    page: renderDashboard,
    requiresAuth: true,
    requiresManager: false,
  },
  {
    path: '/login',
    page: renderLogin,
    requiresAuth: false,
    requiresManager: false,
  },
  {
    path: '/projects',
    page: renderProjects,
    requiresAuth: true,
    requiresManager: false,
  },
  {
    path: '/projects/:id',
    page: renderProjectDetail,
    requiresAuth: true,
    requiresManager: false,
  },
];

/**
 * Obtiene la ruta y los parámetros del hash actual.
 * @returns {{ route: Object|null, params: Object }}
 */
function matchRoute() {
  const hash = window.location.hash.slice(1) || '/';

  for (const route of routes) {
    // Rutas con parámetros dinámicos (ej: /projects/:id)
    if (route.path.includes(':')) {
      const routeParts = route.path.split('/');
      const hashParts = hash.split('/');

      if (routeParts.length !== hashParts.length) continue;

      const params = {};
      let matched = true;

      for (let i = 0; i < routeParts.length; i++) {
        if (routeParts[i].startsWith(':')) {
          // Es un parámetro dinámico
          params[routeParts[i].slice(1)] = hashParts[i];
        } else if (routeParts[i] !== hashParts[i]) {
          matched = false;
          break;
        }
      }

      if (matched) return { route, params };
    } else {
      // Ruta estática
      if (route.path === hash) return { route, params: {} };
    }
  }

  return { route: null, params: {} };
}

/**
 * Navega a una ruta programáticamente.
 * @param {string} path - Ruta (ej: '/projects', '/projects/3')
 */
export function navigate(path) {
  window.location.hash = path;
}

/**
 * Renderiza la ruta actual en el contenedor #app.
 * Aplica guards de autenticación y rol.
 */
async function render() {
  const app = document.getElementById('app');
  const { route, params } = matchRoute();

  // Ruta no encontrada → redirigir
  if (!route) {
    navigate(isAuthenticated() ? '/' : '/login');
    return;
  }

  // Guard: si requiere auth y no está autenticado → login
  if (route.requiresAuth && !isAuthenticated()) {
    navigate('/login');
    return;
  }

  // Guard: si ya está autenticado y va al login → dashboard
  if (!route.requiresAuth && isAuthenticated()) {
    navigate('/');
    return;
  }

  // Guard: si requiere ser manager y no lo es → dashboard
  if (route.requiresManager && !isManager()) {
    navigate('/');
    return;
  }

  // Renderizar la página
  try {
    await route.page(app, params);
  } catch (error) {
    console.error('[Router] Error al renderizar página:', error);
    app.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:center;height:100vh;flex-direction:column;gap:16px">
        <p style="color:#ef4444;font-size:16px">Error al cargar la página</p>
        <p style="color:#8888aa;font-size:13px">${error.message}</p>
      </div>
    `;
  }
}

/**
 * Inicializa el router: escucha cambios de hash.
 */
export function initRouter() {
  window.addEventListener('hashchange', render);
  render(); // Renderizar la ruta inicial
}
