// Modelos de los usuarios y del login.

// Solo existen dos roles.
export type Rol = 'admin' | 'cliente';

export interface Usuario {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  edad: number;
  rol: Rol;
  pedidos?: number;        // cuántos pedidos hizo (solo en el panel admin)
}

// Lo que se envía al registrarse.
export interface DatosRegistro {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
  edad: number;
}

// Lo que se envía al iniciar sesión.
export interface DatosLogin {
  email: string;
  password: string;
}

// Lo que responde la API al iniciar sesión.
export interface RespuestaLogin {
  token: string;
  usuario: Usuario;
}

export interface RespuestaUsuarios {
  total: number;
  usuarios: Usuario[];
}
