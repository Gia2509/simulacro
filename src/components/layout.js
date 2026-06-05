/**
 * components/layout.js
 * Componente de layout principal (Sidebar + Topbar + Content).
 * Se usa en todas las páginas autenticadas.
 */

import { getSession, clearSession } from '../auth/session.js';
import { navigate } from '../router/index.js';
import { icons } from '../utils/helpers.js';
import { toast } from '../utils/toast.js';

/**
 * Retorna el HTML del sidebar completo.
 * @param {string} activePath - Ruta activa para marcar el nav item
 */
function sidebarHTML(activePath) {
  const user = getSession();
  const isManager = user?.role === 'manager';

  const navItems = [
    { path: '/', icon: icons.dashboard, label: 'Dashboard' },
    { path: '/projects', icon: icons.projects, label: 'Proyectos' },
  ];

  const navHTML = navItems
    .map(
      (item) => `
    <button class="nav-item ${activePath === item.path ? 'active' : ''}" data-nav="${item.path}">
      ${item.icon}
      <span>${item.label}</span>
    </button>
  `
    )
    .join('');

  return `
    <aside class="sidebar" id="sidebar">
      <!-- Logo -->
      <div class="sidebar-logo">
        <div class="sidebar-logo-icon">PF</div>
        <div class="sidebar-logo-text">Project<span>Flow</span></div>
      </div>

      <!-- Navegación -->
      <nav class="sidebar-nav">
        <div class="nav-section">
          <p class="nav-section-label">Navegación</p>
          ${navHTML}
        </div>
      </nav>

      <!-- Usuario + Logout -->
      <div class="sidebar-footer">
        <div class="user-card">
          <div class="avatar ${user?.role}">${user?.avatar || '??'}</div>
          <div class="user-info">
            <p class="user-name">${user?.name || 'Usuario'}</p>
            <p class="user-role">${user?.role || ''}</p>
          </div>
          <button class="btn-logout" id="btn-logout" title="Cerrar sesión">
            ${icons.logout}
          </button>
        </div>
      </div>
    </aside>
  `;
}

/**
 * Retorna el HTML del topbar.
 * @param {string} title - Título de la página
 * @param {string} actionHTML - HTML de botones de acción opcionales
 */
function topbarHTML(title, actionHTML = '') {
  return `
    <header class="topbar">
      <h2 class="topbar-title">${title}</h2>
      <div class="topbar-actions">${actionHTML}</div>
    </header>
  `;
}

/**
 * Construye el layout completo y lo inyecta en el contenedor.
 * @param {HTMLElement} container - Contenedor #app
 * @param {string} activePath - Ruta activa
 * @param {string} pageTitle - Título del topbar
 * @param {string} contentHTML - Contenido de la página
 * @param {string} topbarActionsHTML - Botones del topbar
 */
export function renderLayout(container, { activePath, pageTitle, contentHTML, topbarActionsHTML = '' }) {
  container.innerHTML = `
    <div class="app-layout">
      ${sidebarHTML(activePath)}
      <div class="main-content">
        ${topbarHTML(pageTitle, topbarActionsHTML)}
        <main class="page-content">
          ${contentHTML}
        </main>
      </div>
    </div>
  `;

  // Eventos de navegación del sidebar
  container.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigate(btn.dataset.nav);
    });
  });

  // Evento de logout
  const logoutBtn = container.querySelector('#btn-logout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearSession();
      toast.info('Sesión cerrada correctamente');
      navigate('/login');
    });
  }
}
