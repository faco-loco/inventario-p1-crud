// Configuración usada durante ng serve.
export const environment = {
  production: false,

  // La API de FastAPI corre en el mismo equipo.
  apiUrl: 'http://127.0.0.1:8000',

  // Cada cuántos milisegundos se recarga la lista sola
  intervaloSyncMs: 10000
};