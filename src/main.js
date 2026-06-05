/**
 * main.js — Entry point de la SPA
 *
 * Este archivo es el punto de entrada de la aplicación.
 * Su única responsabilidad es importar e inicializar el router.
 * El router se encarga de todo lo demás: autenticación, rendering, navegación.
 */

import { initRouter } from './router/index.js';

// Iniciar la aplicación
initRouter();
