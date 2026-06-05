/**
 * components/project-form.js
 * Formulario para crear y editar proyectos.
 * Usado en modales.
 */

import { getUsers } from '../api/client.js';

/**
 * Genera el HTML del formulario de proyecto.
 * @param {Object|null} project - Proyecto existente para edición (null para crear)
 * @param {Array} users - Lista de usuarios para el selector de responsable
 * @returns {string}
 */
function buildFormHTML(project, users) {
  // Opciones de responsables (solo collaborators y managers)
  const userOptions = users
    .map((u) => `<option value="${u.id}" data-name="${u.name}" ${project?.responsibleId === u.id ? 'selected' : ''}>${u.name} (${u.role})</option>`)
    .join('');

  const statuses = [
    { value: 'pending', label: 'Pendiente' },
    { value: 'active', label: 'Activo' },
    { value: 'completed', label: 'Completado' },
    { value: 'cancelled', label: 'Cancelado' },
  ];

  const statusOptions = statuses
    .map((s) => `<option value="${s.value}" ${project?.status === s.value ? 'selected' : ''}>${s.label}</option>`)
    .join('');

  return `
    <form id="project-form" novalidate>
      <div class="form-group">
        <label class="form-label" for="pf-name">
          Nombre del proyecto <span class="required">*</span>
        </label>
        <input
          type="text"
          id="pf-name"
          class="form-control"
          placeholder="Ej: Sistema ERP Corporativo"
          value="${project?.name || ''}"
          maxlength="100"
          required
        />
        <span class="form-error">El nombre es obligatorio</span>
      </div>

      <div class="form-group">
        <label class="form-label" for="pf-description">
          Descripción <span class="required">*</span>
        </label>
        <textarea
          id="pf-description"
          class="form-control"
          placeholder="Describe los objetivos y alcance del proyecto..."
          required
        >${project?.description || ''}</textarea>
        <span class="form-error">La descripción es obligatoria</span>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label class="form-label" for="pf-status">Estado</label>
          <select id="pf-status" class="form-control">
            ${statusOptions}
          </select>
        </div>

        <div class="form-group">
          <label class="form-label" for="pf-responsible">
            Responsable <span class="required">*</span>
          </label>
          <select id="pf-responsible" class="form-control" required>
            <option value="">Seleccionar responsable...</option>
            ${userOptions}
          </select>
          <span class="form-error">Selecciona un responsable</span>
        </div>
      </div>
    </form>
  `;
}

/**
 * Valida el formulario y retorna los datos o null si hay errores.
 * @param {HTMLElement} formEl
 * @returns {Object|null}
 */
function validateForm(formEl) {
  let isValid = true;

  const nameEl = formEl.querySelector('#pf-name');
  const descEl = formEl.querySelector('#pf-description');
  const responsibleEl = formEl.querySelector('#pf-responsible');

  // Limpiar errores previos
  [nameEl, descEl, responsibleEl].forEach((el) => el.classList.remove('is-invalid'));

  if (!nameEl.value.trim()) {
    nameEl.classList.add('is-invalid');
    isValid = false;
  }

  if (!descEl.value.trim()) {
    descEl.classList.add('is-invalid');
    isValid = false;
  }

  if (!responsibleEl.value) {
    responsibleEl.classList.add('is-invalid');
    isValid = false;
  }

  if (!isValid) return null;

  // Obtener nombre del responsable desde la opción seleccionada
  const selectedOption = responsibleEl.options[responsibleEl.selectedIndex];
  const responsibleName = selectedOption.dataset.name;

  return {
    name: nameEl.value.trim(),
    description: descEl.value.trim(),
    status: formEl.querySelector('#pf-status').value,
    responsibleId: parseInt(responsibleEl.value),
    responsibleName,
  };
}

/**
 * Carga el formulario de proyecto y gestiona el submit.
 * @param {Object} options
 * @param {Object|null} options.project - Proyecto a editar (null para nuevo)
 * @param {Function} options.onSubmit - Callback(data) cuando el form es válido
 * @returns {Promise<{ formHTML: string, handleSubmit: Function }>}
 */
export async function buildProjectForm({ project = null, onSubmit }) {
  const users = await getUsers();
  const formHTML = buildFormHTML(project, users);

  const handleSubmit = (containerEl) => {
    const form = containerEl.querySelector('#project-form');
    if (!form) return;

    const data = validateForm(form);
    if (!data) return;

    onSubmit(data);
  };

  return { formHTML, handleSubmit };
}
