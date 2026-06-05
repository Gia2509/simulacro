/**
 * auth/session.js
 * Maneja la sesión del usuario usando localStorage.
 * Provee funciones para guardar, obtener y limpiar la sesión.
 */

const SESSION_KEY = 'projectflow_session';

/**
 * Guarda la sesión del usuario en localStorage.
 * @param {Object} user - Objeto usuario (sin password)
 */
export function saveSession(user) {
  // Nunca guardar la contraseña en la sesión
  const { password, ...safeUser } = user;
  localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
}

/**
 * Recupera la sesión del usuario desde localStorage.
 * @returns {Object|null} - El usuario o null si no hay sesión
 */
export function getSession() {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Elimina la sesión del localStorage.
 */
export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

/**
 * Verifica si hay una sesión activa.
 * @returns {boolean}
 */
export function isAuthenticated() {
  return getSession() !== null;
}

/**
 * Verifica si el usuario actual tiene un rol específico.
 * @param {string} role - 'manager' | 'collaborator'
 * @returns {boolean}
 */
export function hasRole(role) {
  const user = getSession();
  return user?.role === role;
}

/**
 * Verifica si el usuario actual es manager.
 * @returns {boolean}
 */
export function isManager() {
  return hasRole('manager');
}
