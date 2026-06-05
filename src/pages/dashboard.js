/**
 * pages/dashboard.js
 * Página de Dashboard.
 * Manager: ve métricas globales + proyectos recientes.
 * Collaborator: ve sus proyectos asignados y sus estados.
 */

import { getSession } from '../auth/session.js';
import { getProjects, getProjectsByResponsible } from '../api/client.js';
import { renderLayout } from '../components/layout.js';
import { navigate } from '../router/index.js';
import { statusBadge, formatDate, loadingHTML, icons } from '../utils/helpers.js';

/**
 * Renderiza el dashboard de Manager.
 * Muestra estadísticas globales y tabla de proyectos recientes.
 * @param {Array} projects
 * @returns {string}
 */
function managerDashboardHTML(projects) {
  const total = projects.length;
  const active = projects.filter((p) => p.status === 'active').length;
  const completed = projects.filter((p) => p.status === 'completed').length;
  const pending = projects.filter((p) => p.status === 'pending').length;

  // Últimos 5 proyectos (por fecha de creación, más recientes primero)
  const recent = [...projects]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const recentRows = recent
    .map(
      (p) => `
      <tr>
        <td class="td-name">${p.name}</td>
        <td>${statusBadge(p.status)}</td>
        <td>${p.responsibleName}</td>
        <td>${formatDate(p.createdAt)}</td>
        <td>
          <button class="btn btn-ghost btn-sm btn-icon" data-view="${p.id}" title="Ver detalle">
            ${icons.eye}
          </button>
        </td>
      </tr>
    `
    )
    .join('');

  return `
    <!-- Estadísticas -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon blue">${icons.projects}</div>
        <div class="stat-value">${total}</div>
        <div class="stat-label">Total de proyectos</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon green">${icons.check}</div>
        <div class="stat-value">${active}</div>
        <div class="stat-label">Proyectos activos</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon yellow">${icons.calendar}</div>
        <div class="stat-value">${pending}</div>
        <div class="stat-label">Proyectos pendientes</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon red">${icons.warning}</div>
        <div class="stat-value">${completed}</div>
        <div class="stat-label">Proyectos finalizados</div>
      </div>
    </div>

    <!-- Proyectos recientes -->
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Actividad reciente</h3>
        <button class="btn btn-secondary btn-sm" data-nav="/projects">Ver todos</button>
      </div>
      <div class="table-wrapper" style="border:none;border-radius:0">
        <table>
          <thead>
            <tr>
              <th>Proyecto</th>
              <th>Estado</th>
              <th>Responsable</th>
              <th>Creado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${recentRows.length > 0 ? recentRows : '<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:32px">No hay proyectos aún</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

/**
 * Renderiza el dashboard de Collaborator.
 * Muestra solo sus proyectos asignados con estados.
 * @param {Array} projects - Proyectos del collaborator
 * @param {Object} user
 * @returns {string}
 */
function collaboratorDashboardHTML(projects, user) {
  const total = projects.length;
  const active = projects.filter((p) => p.status === 'active').length;
  const completed = projects.filter((p) => p.status === 'completed').length;
  const pending = projects.filter((p) => p.status === 'pending').length;

  const projectCards = projects
    .map(
      (p) => `
      <div class="project-card">
        <div class="project-card-header">
          <h4 class="project-name">${p.name}</h4>
          ${statusBadge(p.status)}
        </div>
        <p class="project-description">${p.description}</p>
        <div class="project-meta">
          <span class="project-meta-item">
            ${icons.calendar}
            ${formatDate(p.createdAt)}
          </span>
        </div>
        <div class="project-card-actions">
          <button class="btn btn-secondary btn-sm" data-view="${p.id}">
            ${icons.eye} Ver detalle
          </button>
        </div>
      </div>
    `
    )
    .join('');

  return `
    <!-- Saludo personalizado -->
    <div style="margin-bottom:var(--space-8)">
      <h1 style="font-family:var(--font-display);font-size:28px;font-weight:800;color:var(--text-primary);margin-bottom:var(--space-2)">
        Hola, ${user.name.split(' ')[0]} 👋
      </h1>
      <p style="color:var(--text-secondary);font-size:15px">
        Aquí está el resumen de tus proyectos asignados.
      </p>
    </div>

    <!-- Estadísticas del collaborator -->
    <div class="stats-grid" style="grid-template-columns:repeat(3,1fr);max-width:600px">
      <div class="stat-card">
        <div class="stat-icon blue">${icons.projects}</div>
        <div class="stat-value">${total}</div>
        <div class="stat-label">Proyectos asignados</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon green">${icons.check}</div>
        <div class="stat-value">${active}</div>
        <div class="stat-label">Activos</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon yellow">${icons.calendar}</div>
        <div class="stat-value">${completed}</div>
        <div class="stat-label">Completados</div>
      </div>
    </div>

    <!-- Proyectos -->
    <div style="margin-top:var(--space-6)">
      <h3 style="font-family:var(--font-display);font-weight:700;font-size:18px;color:var(--text-primary);margin-bottom:var(--space-5)">
        Mis proyectos
      </h3>
      ${
        projects.length > 0
          ? `<div class="projects-grid">${projectCards}</div>`
          : `<div class="empty-state">
              ${icons.projects}
              <h3>Sin proyectos asignados</h3>
              <p>No tienes proyectos asignados actualmente.</p>
            </div>`
      }
    </div>
  `;
}

/**
 * Página principal: Dashboard.
 * @param {HTMLElement} container
 */
export async function renderDashboard(container) {
  const user = getSession();

  // Mostrar skeleton de carga
  renderLayout(container, {
    activePath: '/',
    pageTitle: 'Dashboard',
    contentHTML: loadingHTML(),
  });

  try {
    let projects;
    let contentHTML;

    if (user.role === 'manager') {
      // Manager ve todos los proyectos
      projects = await getProjects();
      contentHTML = managerDashboardHTML(projects);
    } else {
      // Collaborator ve solo los suyos
      projects = await getProjectsByResponsible(user.id);
      contentHTML = collaboratorDashboardHTML(projects, user);
    }

    // Re-renderizar con datos reales
    renderLayout(container, {
      activePath: '/',
      pageTitle: 'Dashboard',
      contentHTML,
    });

    // Adjuntar eventos de navegación a los botones de ver detalle y "ver todos"
    container.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(`/projects/${btn.dataset.view}`));
    });

    container.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.dataset.nav));
    });

  } catch (error) {
    console.error('[Dashboard] Error al cargar datos:', error);
    renderLayout(container, {
      activePath: '/',
      pageTitle: 'Dashboard',
      contentHTML: `
        <div class="empty-state">
          ${icons.warning}
          <h3>Error al cargar datos</h3>
          <p>${error.message}</p>
        </div>
      `,
    });
  }
}
