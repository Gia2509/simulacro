/**
 * api/client.js
 * Capa de abstracción para consumir la API de json-server.
 * Centraliza todas las llamadas HTTP (GET, POST, PATCH, DELETE).
 */

const BASE_URL = 'http://localhost:3001';

/**
 * Función base para hacer peticiones HTTP.
 * Lanza un error si la respuesta no es OK.
 * @param {string} endpoint - Ruta relativa (ej: '/projects')
 * @param {Object} options - Opciones de fetch
 */
async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const config = {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  };

  const response = await fetch(url, config);

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Error ${response.status}: ${errorText}`);
  }

  // DELETE devuelve 200 con {} vacío
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

// ==================== USERS ====================

/**
 * Obtiene todos los usuarios.
 * @returns {Promise<Array>}
 */
export function getUsers() {
  return request('/users');
}

/**
 * Busca un usuario por email y contraseña para login.
 * json-server permite filtrar con query params.
 * @param {string} email
 * @param {string} password
 * @returns {Promise<Object|null>} - El usuario o null si no se encontró
 */
export async function findUser(email, password) {
  const users = await request(`/users?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`);
  return users.length > 0 ? users[0] : null;
}

// ==================== PROJECTS ====================

/**
 * Obtiene todos los proyectos.
 * @returns {Promise<Array>}
 */
export function getProjects() {
  return request('/projects');
}

/**
 * Obtiene los proyectos asignados a un usuario específico.
 * @param {number} userId
 * @returns {Promise<Array>}
 */
export function getProjectsByResponsible(userId) {
  return request(`/projects?responsibleId=${userId}`);
}

/**
 * Obtiene un proyecto por su ID.
 * @param {number|string} id
 * @returns {Promise<Object>}
 */
export function getProject(id) {
  return request(`/projects/${id}`);
}

/**
 * Crea un nuevo proyecto.
 * @param {Object} projectData
 * @returns {Promise<Object>} - El proyecto creado con su id asignado
 */
export function createProject(projectData) {
  return request('/projects', {
    method: 'POST',
    body: JSON.stringify({
      ...projectData,
      createdAt: new Date().toISOString().split('T')[0],
    }),
  });
}

/**
 * Actualiza completamente un proyecto (PUT).
 * @param {number|string} id
 * @param {Object} projectData
 * @returns {Promise<Object>}
 */
export function updateProject(id, projectData) {
  return request(`/projects/${id}`, {
    method: 'PUT',
    body: JSON.stringify(projectData),
  });
}

/**
 * Actualiza parcialmente un proyecto (PATCH).
 * Usado por collaborators para cambiar solo el estado.
 * @param {number|string} id
 * @param {Object} patch - Solo los campos a cambiar
 * @returns {Promise<Object>}
 */
export function patchProject(id, patch) {
  return request(`/projects/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
}

/**
 * Elimina un proyecto por ID.
 * @param {number|string} id
 * @returns {Promise<null>}
 */
export function deleteProject(id) {
  return request(`/projects/${id}`, {
    method: 'DELETE',
  });
}
