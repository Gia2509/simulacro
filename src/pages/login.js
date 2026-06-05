/**
 * pages/login.js
 * Página de inicio de sesión.
 * Valida credenciales contra json-server y persiste la sesión.
 */

import { findUser } from '../api/client.js';
import { saveSession } from '../auth/session.js';
import { navigate } from '../router/index.js';

/**
 * Renderiza la página de login en el contenedor.
 * @param {HTMLElement} container - #app
 */
export function renderLogin(container) {
  container.innerHTML = `
    <div class="login-page">
      <div class="login-card">

        <!-- Header -->
        <div class="login-header">
          <div class="login-logo">PF</div>
          <h1 class="login-title">ProjectFlow</h1>
          <p class="login-subtitle">Gestión de proyectos internos</p>
        </div>

        <!-- Error message -->
        <div class="login-error" id="login-error">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"/>
          </svg>
          <span id="login-error-text">Credenciales incorrectas</span>
        </div>

        <!-- Formulario -->
        <form id="login-form" novalidate>
          <div class="form-group">
            <label class="form-label" for="login-email">Correo electrónico</label>
            <input
              type="email"
              id="login-email"
              class="form-control"
              placeholder="usuario@empresa.com"
              autocomplete="email"
              required
            />
            <span class="form-error">Ingresa un correo válido</span>
          </div>

          <div class="form-group">
            <label class="form-label" for="login-password">Contraseña</label>
            <input
              type="password"
              id="login-password"
              class="form-control"
              placeholder="••••••••"
              autocomplete="current-password"
              required
            />
            <span class="form-error">La contraseña es obligatoria</span>
          </div>

          <button type="submit" class="btn btn-primary w-full" id="login-btn" style="margin-top:8px">
            Iniciar sesión
          </button>
        </form>

      </div>
    </div>
  `;

  // Referencias a elementos del DOM
  const form = container.querySelector('#login-form');
  const emailEl = container.querySelector('#login-email');
  const passwordEl = container.querySelector('#login-password');
  const loginBtn = container.querySelector('#login-btn');
  const errorBox = container.querySelector('#login-error');
  const errorText = container.querySelector('#login-error-text');

  /**
   * Muestra el error de login.
   * @param {string} message
   */
  function showError(message) {
    errorText.textContent = message;
    errorBox.classList.add('visible');
  }

  /**
   * Oculta el error de login.
   */
  function hideError() {
    errorBox.classList.remove('visible');
  }

  /**
   * Valida el formulario localmente.
   * @returns {boolean}
   */
  function validate() {
    let valid = true;

    emailEl.classList.remove('is-invalid');
    passwordEl.classList.remove('is-invalid');

    if (!emailEl.value.trim() || !emailEl.value.includes('@')) {
      emailEl.classList.add('is-invalid');
      valid = false;
    }

    if (!passwordEl.value.trim()) {
      passwordEl.classList.add('is-invalid');
      valid = false;
    }

    return valid;
  }

  // Manejar submit del formulario
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError();

    if (!validate()) return;

    // Estado de carga
    loginBtn.disabled = true;
    loginBtn.textContent = 'Verificando...';

    try {
      // Buscar usuario en json-server
      const user = await findUser(emailEl.value.trim(), passwordEl.value.trim());

      if (!user) {
        showError('Correo o contraseña incorrectos. Verifica tus datos.');
        return;
      }

      // Guardar sesión y navegar al dashboard
      saveSession(user);
      navigate('/');

    } catch (error) {
      console.error('[Login] Error al autenticar:', error);
      showError('No se pudo conectar con el servidor. Asegúrate de que json-server está corriendo en el puerto 3001.');
    } finally {
      loginBtn.disabled = false;
      loginBtn.textContent = 'Iniciar sesión';
    }
  });

  // Ocultar error al escribir
  [emailEl, passwordEl].forEach((el) => {
    el.addEventListener('input', hideError);
  });

  // Focus automático en el campo de email
  emailEl.focus();
}
