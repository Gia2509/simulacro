/**
 * pages/projects.js
 * Página de lista de proyectos.
 * Manager: ve todos + CRUD completo.
 * Collaborator: ve los suyos + puede cambiar estado.
 */

import { getSession } from '../auth/session.js';
import { getProjects, getProjectsByResponsible, createProject, updateProject, deleteProject } from '../api/client.js';
import { renderLayout } from '../components/layout.js';
import { openModal, openConfirm } from '../components/modal.js';
import { buildProjectForm } from '../components/project-form.js';
import { navigate } from '../router/index.js';
import { statusBadge, formatDate, filterProjects, debounce, loadingHTML, icons } from '../utils/helpers.js';
import { toast } from '../utils/toast.js';

// Estado local de la página (filter + búsqueda)
let state = {
  allProjects: [],
  search: '',
  statusFilter: 'all',
};

/**
 * Genera el HTML de los filtros + búsqueda.
 */
function filtersHTML() {
  const filters = [
    { value: 'all', label: 'Todos' },
    { value: 'active', label: 'Activos' },
    { value: 'pending', label: 'Pendientes' },
    { value: 'completed', label: 'Completados' },
    { value: 'cancelled', label: 'Cancelados' },
  ];

  const chipsHTML = filters
    .map(
      (f) =>
        `<button class="filter-chip ${state.statusFilter === f.value ? 'active' : ''}" data-filter="${f.value}">${f.label}</button>`
    )
    .join('');

  return `
    <div class="filters-bar">
      <div class="search-input-wrapper">
        ${icons.search}
        <input
          type="text"
          class="search-input"
          id="projects-search"
          placeholder="Buscar proyectos..."
          value="${state.search}"
        />
      </div>
      ${chipsHTML}
    </div>
  `;
}

/**
 * Genera el HTML de las cards de proyectos.
 * @param {Array} projects
 * @param {boolean} isManager
 */
function projectsGridHTML(projects, isManager) {
  if (projects.length === 0) {
    return `
      <div class="empty-state">
        ${icons.projects}
        <h3>No se encontraron proyectos</h3>
        <p>Intenta cambiar los filtros o el término de búsqueda.</p>
      </div>
    `;
  }

  return `
    <div class="projects-grid" id="projects-grid">
      ${projects.map((p) => projectCardHTML(p, isManager)).join('')}
    </div>
  `;
}

/**
 * Card individual de proyecto.
 * @param {Object} p - Proyecto
 * @param {boolean} isManager
 */
function projectCardHTML(p, isManager) {
  const actions = isManager
    ? `
        <button class="btn btn-secondary btn-sm" data-view="${p.id}">
          ${icons.eye} Ver
        </button>
        <button class="btn btn-ghost btn-sm btn-icon" data-edit="${p.id}" title="Editar">
          ${icons.edit}
        </button>
        <button class="btn btn-danger btn-sm btn-icon" data-delete="${p.id}" title="Eliminar">
          ${icons.trash}
        </button>
      `
    : `
        <button class="btn btn-secondary btn-sm" data-view="${p.id}">
          ${icons.eye} Ver detalle
        </button>
      `;

  return `
    <div class="project-card" data-project-id="${p.id}">
      <div class="project-card-header">
        <h4 class="project-name">${p.name}</h4>
        ${statusBadge(p.status)}
      </div>
      <p class="project-description">${p.description}</p>
      <div class="project-meta">
        <span class="project-meta-item">
          ${icons.user}
          ${p.responsibleName}
        </span>
        <span class="project-meta-item">
          ${icons.calendar}
          ${formatDate(p.createdAt)}
        </span>
      </div>
      <div class="project-card-actions">
        ${actions}
      </div>
    </div>
  `;
}

/**
 * Abre el modal para crear un nuevo proyecto.
 * @param {Function} onSuccess - Callback tras crear
 */
async function openCreateModal(onSuccess) {
  let handleSubmit;

  const { formHTML, handleSubmit: hs } = await buildProjectForm({
    project: null,
    onSubmit: async (data) => {
      try {
        await createProject(data);
        toast.success('Proyecto creado correctamente');
        modal.close();
        onSuccess();
      } catch (err) {
        toast.error('Error al crear el proyecto: ' + err.message);
      }
    },
  });

  handleSubmit = hs;

  const modal = openModal({
    title: 'Nuevo proyecto',
    bodyHTML: formHTML,
    footerHTML: `
      <button class="btn btn-ghost" id="modal-cancel">Cancelar</button>
      <button class="btn btn-primary" id="modal-submit">
        ${icons.plus} Crear proyecto
      </button>
    `,
    onMount: (overlay, close) => {
      overlay.querySelector('#modal-cancel').addEventListener('click', close);
      overlay.querySelector('#modal-submit').addEventListener('click', () => handleSubmit(overlay));
    },
  });
}

/**
 * Abre el modal para editar un proyecto.
 * @param {Object} project
 * @param {Function} onSuccess
 */
async function openEditModal(project, onSuccess) {
  let handleSubmit;

  const { formHTML, handleSubmit: hs } = await buildProjectForm({
    project,
    onSubmit: async (data) => {
      try {
        await updateProject(project.id, { ...project, ...data });
        toast.success('Proyecto actualizado correctamente');
        modal.close();
        onSuccess();
      } catch (err) {
        toast.error('Error al actualizar: ' + err.message);
      }
    },
  });

  handleSubmit = hs;

  const modal = openModal({
    title: 'Editar proyecto',
    bodyHTML: formHTML,
    footerHTML: `
      <button class="btn btn-ghost" id="modal-cancel">Cancelar</button>
      <button class="btn btn-primary" id="modal-submit">
        ${icons.edit} Guardar cambios
      </button>
    `,
    onMount: (overlay, close) => {
      overlay.querySelector('#modal-cancel').addEventListener('click', close);
      overlay.querySelector('#modal-submit').addEventListener('click', () => handleSubmit(overlay));
    },
  });
}

/**
 * Renderiza la lista de proyectos en el contenedor de la grilla.
 * @param {HTMLElement} container
 * @param {boolean} isManager
 */
function rerenderGrid(container, isManager) {
  const filtered = filterProjects(state.allProjects, state.search, state.statusFilter);
  const gridContainer = container.querySelector('#grid-container');
  if (gridContainer) {
    gridContainer.innerHTML = projectsGridHTML(filtered, isManager);
    attachCardEvents(container, isManager);
  }
}

/**
 * Adjunta eventos a las cards de proyectos (ver, editar, eliminar).
 * @param {HTMLElement} container
 * @param {boolean} isManager
 */
function attachCardEvents(container, isManager) {
  // Ver detalle
  container.querySelectorAll('[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => navigate(`/projects/${btn.dataset.view}`));
  });

  if (!isManager) return;

  // Editar
  container.querySelectorAll('[data-edit]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = parseInt(btn.dataset.edit);
      const project = state.allProjects.find((p) => p.id === id);
      if (!project) return;
      await openEditModal(project, () => loadAndRender(container, isManager));
    });
  });

  // Eliminar
  container.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.delete);
      const project = state.allProjects.find((p) => p.id === id);
      if (!project) return;

      openConfirm({
        title: '¿Eliminar proyecto?',
        message: `Estás por eliminar "<strong>${project.name}</strong>". Esta acción no se puede deshacer.`,
        confirmLabel: 'Eliminar proyecto',
        confirmClass: 'btn-danger',
        onConfirm: async () => {
          try {
            await deleteProject(id);
            toast.success('Proyecto eliminado correctamente');
            await loadAndRender(container, isManager);
          } catch (err) {
            toast.error('Error al eliminar: ' + err.message);
          }
        },
      });
    });
  });
}

/**
 * Carga proyectos desde la API y re-renderiza la grilla.
 */
async function loadAndRender(container, isManager) {
  const user = getSession();
  try {
    state.allProjects = isManager
      ? await getProjects()
      : await getProjectsByResponsible(user.id);
    rerenderGrid(container, isManager);
  } catch (err) {
    toast.error('Error al cargar proyectos: ' + err.message);
  }
}

/**
 * Página de proyectos.
 * @param {HTMLElement} container
 */
export async function renderProjects(container) {
  const user = getSession();
  const isManager = user.role === 'manager';

  // Mostrar skeleton
  renderLayout(container, {
    activePath: '/projects',
    pageTitle: 'Proyectos',
    contentHTML: loadingHTML(),
  });

  try {
    // Cargar datos
    state.allProjects = isManager
      ? await getProjects()
      : await getProjectsByResponsible(user.id);
    state.search = '';
    state.statusFilter = 'all';

    const createBtnHTML = isManager
      ? `<button class="btn btn-primary" id="btn-create-project">${icons.plus} Nuevo proyecto</button>`
      : '';

    const filtered = filterProjects(state.allProjects, state.search, state.statusFilter);

    renderLayout(container, {
      activePath: '/projects',
      pageTitle: 'Proyectos',
      topbarActionsHTML: createBtnHTML,
      contentHTML: `
        <div class="page-header">
          <div class="page-header-left">
            <h1>${isManager ? 'Todos los proyectos' : 'Mis proyectos'}</h1>
            <p>${isManager ? 'Administra y gestiona todos los proyectos' : 'Proyectos asignados a ti'}</p>
          </div>
        </div>

        ${filtersHTML()}

        <div id="grid-container">
          ${projectsGridHTML(filtered, isManager)}
        </div>
      `,
    });

    // Evento: crear proyecto (solo manager)
    const createBtn = container.querySelector('#btn-create-project');
    if (createBtn) {
      createBtn.addEventListener('click', () => {
        openCreateModal(() => loadAndRender(container, isManager));
      });
    }

    // Evento: búsqueda con debounce
    const searchInput = container.querySelector('#projects-search');
    if (searchInput) {
      searchInput.addEventListener(
        'input',
        debounce((e) => {
          state.search = e.target.value;
          rerenderGrid(container, isManager);
        }, 300)
      );
    }

    // Evento: filtros de estado
    container.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-filter]');
      if (!chip) return;

      state.statusFilter = chip.dataset.filter;

      // Actualizar chips activos
      container.querySelectorAll('.filter-chip').forEach((c) => {
        c.classList.toggle('active', c.dataset.filter === state.statusFilter);
      });

      rerenderGrid(container, isManager);
    });

    // Adjuntar eventos de cards
    attachCardEvents(container, isManager);

  } catch (error) {
    console.error('[Projects] Error:', error);
    renderLayout(container, {
      activePath: '/projects',
      pageTitle: 'Proyectos',
      contentHTML: `
        <div class="empty-state">
          ${icons.warning}
          <h3>Error al cargar proyectos</h3>
          <p>${error.message}</p>
        </div>
      `,
    });
  }
}
