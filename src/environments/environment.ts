// Configuración pública del frontend: NO guardar contraseñas.
export const environment = {
  production: true,

  // Dirección base de la API de FastAPI + MongoDB.
  apiUrl: 'http://127.0.0.1:8000',

  // Cada cuántos milisegundos se recarga la lista sola
  intervaloSyncMs: 10000
};