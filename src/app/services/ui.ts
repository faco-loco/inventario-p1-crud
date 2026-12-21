// =====================================================
// SERVICIO: INTERFAZ (qué modal está abierto y avisos)
//
// Los modales de login, registro y carrito se abren desde
// varias partes (header, tarjetas, guard...). Por eso su
// estado vive en un servicio compartido.
// =====================================================
import { Service, signal } from '@angular/core';

export type ModalAbierto = 'login' | 'registro' | 'carrito' | null;
export type PestanaCarrito = 'carrito' | 'pedidos';

export interface Aviso {
  texto: string;
  tipo: 'ok' | 'error';
}

@Service()
export class UiService {
  readonly modal = signal<ModalAbierto>(null);
  readonly pestanaCarrito = signal<PestanaCarrito>('carrito');
  readonly emailSugerido = signal('');       // email recién registrado
  readonly avisoActual = signal<Aviso | null>(null);

  private temporizador?: ReturnType<typeof setTimeout>;

  abrir(modal: ModalAbierto, pestana: PestanaCarrito = 'carrito'): void {
    this.pestanaCarrito.set(pestana);
    this.modal.set(modal);
  }

  cerrar(): void {
    this.modal.set(null);
  }

  // Muestra un mensaje flotante (toast) durante 3 segundos.
  aviso(texto: string, tipo: 'ok' | 'error' = 'ok'): void {
    clearTimeout(this.temporizador);
    this.avisoActual.set({ texto, tipo });
    this.temporizador = setTimeout(() => this.avisoActual.set(null), 3200);
  }
}
