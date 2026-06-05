/**
 * pages/project-detail.js
 * Página de detalle de un proyecto.
 * Manager: puede editar y eliminar.
 * Collaborator: puede ver y cambiar solo el estado (si es su proyecto).
 */

import { getSession } from '../auth/session.js';
import { getProject, updateProject, patchProject, deleteProject } from '../api/client.js';
import { renderLayout } from '../components/layout.js';
import { openModal, openConfirm } from '../components/modal.js';
import { buildProjectForm } from '../components/project-form.js';
import { navigate } from '../router/index.js';
import { statusBadge, statusLabel, formatDate, loadingHTML, icons } from '../utils/helpers.js';
import { toast } from '../utils/toast.js';

/**
 * HTML del detalle del proyecto.
 * @param {Object} project
 * @param {Object} user
 * @param {boolean} isManager
 * @param {boolean} isOwner - Si el collaborator es el responsable
 */
function detailHTML(project, user, isManager, isOwner) {
  // Opciones de estado (para collaborator)
  const statusOptions = [
    { value: 'pending', label: 'Pendiente' },
    { value: 'active', label: 'Activo' },
    { value: 'completed', label: 'Completado' },
    { value: 'cancelled', label: 'Cancelado' },
  ]
    .map((s) => `<option value="${s.value}" ${project.status === s.value ? 'selected' : ''}>${s.label}</option>`)
    .join('');

  const statusControl = isOwner
    ? `
      <div style="margin-top:var(--space-3)">
        <label class="form-label" style="margin-bottom:var(--space-2)">Actualizar estado</label>
        <div style="display:flex;gap:var(--space-3);align-items:center">
          <select id="status-update" class="form-control" style="max-width:200px">
            ${statusOptions}
          </select>
          <button class="btn btn-primary btn-sm" id="btn-update-status">
            ${icons.check} Actualizar
          </button>
        </div>
      </div>
    `
    : '';

  const managerActions = isManager
    ? `
      <button class="btn btn-secondary" id="btn-edit-project">
        ${icons.edit} Editar proyecto
      </button>
      <button class="btn btn-danger" id="btn-delete-project">
        ${icons.trash} Eliminar
      </button>
    `
    : '';

  return `
    <!-- Back button -->
    <button class="detail-back" id="btn-back">
      ${icons.back}
      Volver a proyectos
    </button>

    <!-- Header -->
    <div class="detail-header">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:var(--space-4);flex-wrap:wrap">
        <div>
          <h1 class="detail-title">${project.name}</h1>
          <div class="detail-meta">
            ${statusBadge(project.status)}
            <span class="project-meta-item">${icons.calendar} Creado el ${formatDate(project.createdAt)}</span>
            <span class="project-meta-item">${icons.user} ${project.responsibleName}</span>
          </div>
        </div>
        <div style="display:flex;gap:var(--space-3);flex-wrap:wrap">
          ${managerActions}
        </div>
      </div>
    </div>

    <!-- Content Grid -->
    <div class="detail-grid">
      <!-- Main info -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Información del proyecto</h3>
        </div>
        <div class="card-body">
          <div class="detail-field">
            <p class="detail-field-label">Descripción</p>
            <p class="detail-field-value">${project.description}</p>
          </div>
          <div class="detail-field">
            <p class="detail-field-label">Responsable</p>
            <p class="detail-field-value">${project.responsibleName}</p>
          </div>
          <div class="detail-field">
            <p class="detail-field-label">Fecha de creación</p>
            <p class="detail-field-value">${formatDate(project.createdAt)}</p>
          </div>
        </div>
      </div>

      <!-- Status card -->
      <div>
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Estado actual</h3>
          </div>
          <div class="card-body">
            <div style="margin-bottom:var(--space-4)">
              ${statusBadge(project.status)}
              <p style="font-size:13px;color:var(--text-muted);margin-top:var(--space-2)">${statusLabel(project.status)}</p>
            </div>
            ${statusControl}
          </div>
        </div>

        <!-- Permisos info -->
        <div class="card" style="margin-top:var(--space-4)">
          <div class="card-header">
            <h3 class="card-title">Tu acceso</h3>
          </div>
          <div class="card-body">
            ${
              isManager
                ? `
              <p style="font-size:13px;color:var(--text-secondary);line-height:1.8">
                Como <strong style="color:var(--accent)">Manager</strong> tienes acceso completo a este proyecto: puedes ver, editar y eliminar.
              </p>
            `
                : isOwner
                ? `
              <p style="font-size:13px;color:var(--text-secondary);line-height:1.8">
                Eres el <strong style="color:var(--accent)">responsable</strong> de este proyecto. Puedes actualizar su estado.
              </p>
            `
                : `
              <p style="font-size:13px;color:var(--text-secondary);line-height:1.8">
                Tienes acceso de <strong style="color:var(--text-muted)">solo lectura</strong> en este proyecto.
              </p>
            `
            }
          </div>
        </div>
      </div>
    </div>
  `;
}

/**
 * Abre el modal de edición del proyecto.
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
        toast.success('Proyecto actualizado');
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
      <button class="btn btn-primary" id="modal-submit">${icons.edit} Guardar cambios</button>
    `,
    onMount: (overlay, close) => {
      overlay.querySelector('#modal-cancel').addEventListener('click', close);
      overlay.querySelector('#modal-submit').addEventListener('click', () => handleSubmit(overlay));
    },
  });
}

/**
 * Página de detalle de proyecto.
 * @param {HTMLElement} container
 * @param {Object} params - { id: string }
 */
export async function renderProjectDetail(container, params) {
  const user = getSession();
  const isManager = user.role === 'manager';
  const projectId = parseInt(params.id);

  // Mostrar skeleton
  renderLayout(container, {
    activePath: '/projects',
    pageTitle: 'Detalle de proyecto',
    contentHTML: loadingHTML(),
  });

  try {
    const project = await getProject(projectId);

    // Verificar si el collaborator tiene acceso a este proyecto
    if (!isManager && project.responsibleId !== user.id) {
      // Collaborator no tiene acceso a proyectos ajenos
      toast.warning('No tienes permiso para ver este proyecto');
      navigate('/projects');
      return;
    }

    const isOwner = !isManager && project.responsibleId === user.id;

    const renderPage = (proj) => {
      renderLayout(container, {
        activePath: '/projects',
        pageTitle: proj.name,
        contentHTML: detailHTML(proj, user, isManager, isOwner),
      });

      // Volver
      container.querySelector('#btn-back')?.addEventListener('click', () => navigate('/projects'));

      // Editar (manager)
      container.querySelector('#btn-edit-project')?.addEventListener('click', async () => {
        await openEditModal(proj, async () => {
          const updated = await getProject(projectId);
          renderPage(updated);
        });
      });

      // Eliminar (manager)
      container.querySelector('#btn-delete-project')?.addEventListener('click', () => {
        openConfirm({
          title: '¿Eliminar proyecto?',
          message: `Eliminarás "<strong>${proj.name}</strong>" de forma permanente.`,
          confirmLabel: 'Eliminar',
          confirmClass: 'btn-danger',
          onConfirm: async () => {
            try {
              await deleteProject(projectId);
              toast.success('Proyecto eliminado');
              navigate('/projects');
            } catch (err) {
              toast.error('Error al eliminar: ' + err.message);
            }
          },
        });
      });

      // Actualizar estado (collaborator owner)
      container.querySelector('#btn-update-status')?.addEventListener('click', async () => {
        const select = container.querySelector('#status-update');
        const newStatus = select?.value;
        if (!newStatus || newStatus === proj.status) return;

        try {
          const updated = await patchProject(projectId, { status: newStatus });
          toast.success('Estado actualizado correctamente');
          renderPage(updated);
        } catch (err) {
          toast.error('Error al actualizar estado: ' + err.message);
        }
      });
    };

    renderPage(project);

  } catch (error) {
    console.error('[ProjectDetail] Error:', error);
    renderLayout(container, {
      activePath: '/projects',
      pageTitle: 'Error',
      contentHTML: `
        <button class="detail-back" id="btn-back">${icons.back} Volver</button>
        <div class="empty-state">
          ${icons.warning}
          <h3>No se encontró el proyecto</h3>
          <p>${error.message}</p>
        </div>
      `,
    });
    container.querySelector('#btn-back')?.addEventListener('click', () => navigate('/projects'));
  }
}
