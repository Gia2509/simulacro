/**
 * components/modal.js
 * Componente Modal reutilizable.
 * Soporta apertura/cierre con overlay y tecla Escape.
 */

/**
 * Abre un modal con el contenido dado.
 * @param {Object} options
 * @param {string} options.title - Título del modal
 * @param {string} options.bodyHTML - Contenido HTML del body
 * @param {string} options.footerHTML - Botones del footer
 * @param {Function} options.onMount - Callback ejecutado tras insertar el modal en el DOM
 * @returns {{ close: Function }} - Objeto con función para cerrar el modal
 */
export function openModal({ title, bodyHTML, footerHTML = '', onMount }) {
  // Crear overlay
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-header">
        <h2 class="modal-title" id="modal-title">${title}</h2>
        <button class="modal-close" id="modal-close-btn" aria-label="Cerrar">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>
      </div>
      <div class="modal-body">
        ${bodyHTML}
      </div>
      ${footerHTML ? `<div class="modal-footer">${footerHTML}</div>` : ''}
    </div>
  `;

  document.body.appendChild(overlay);

  const close = () => {
    overlay.remove();
    document.removeEventListener('keydown', onEscape);
  };

  // Cerrar con botón X
  overlay.querySelector('#modal-close-btn').addEventListener('click', close);

  // Cerrar haciendo clic en el overlay (fuera del modal)
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  // Cerrar con tecla Escape
  const onEscape = (e) => {
    if (e.key === 'Escape') close();
  };
  document.addEventListener('keydown', onEscape);

  // Ejecutar callback de montaje (para adjuntar eventos al contenido)
  if (onMount) onMount(overlay, close);

  return { close };
}

/**
 * Abre un diálogo de confirmación.
 * @param {Object} options
 * @param {string} options.title
 * @param {string} options.message
 * @param {string} options.confirmLabel
 * @param {string} options.confirmClass
 * @param {Function} options.onConfirm - Callback si el usuario confirma
 */
export function openConfirm({ title, message, confirmLabel = 'Confirmar', confirmClass = 'btn-danger', onConfirm }) {
  const { close } = openModal({
    title: '',
    bodyHTML: `
      <div class="text-center">
        <div class="confirm-icon">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"/>
          </svg>
        </div>
        <h3 class="confirm-title">${title}</h3>
        <p class="confirm-text">${message}</p>
      </div>
    `,
    footerHTML: `
      <button class="btn btn-ghost" id="confirm-cancel">Cancelar</button>
      <button class="btn ${confirmClass}" id="confirm-ok">${confirmLabel}</button>
    `,
    onMount: (overlay, closeModal) => {
      overlay.querySelector('#confirm-cancel').addEventListener('click', closeModal);
      overlay.querySelector('#confirm-ok').addEventListener('click', async () => {
        closeModal();
        if (onConfirm) await onConfirm();
      });
    },
  });
}
