// Funciones de ayuda para mostrar cada categoría con su ícono y color.

// "Periféricos" -> "perifericos" (minúsculas y sin tildes)
function clave(categoria: string): string {
  return categoria.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function iconoCategoria(categoria: string): string {
  switch (clave(categoria)) {
    case 'computadoras': return '💻';
    case 'perifericos': return '🖱️';
    case 'redes': return '📡';
    default: return '📦';
  }
}

// Ícono según el NOMBRE del producto; si no lo reconoce, usa el de su categoría.
const ICONOS: [string, string][] = [
  ['laptop', '💻'], ['mouse', '🖱️'], ['teclado', '⌨️'], ['monitor', '🖥️'],
  ['router', '📶'], ['tablet', '📱'], ['impresora', '🖨️'], ['pc', '🖥️'],
  ['audifono', '🎧'], ['webcam', '📷'], ['camara', '📷'], ['parlante', '🔊'],
  ['switch', '🔀'], ['cable', '🔌'], ['repetidor', '📶'], ['access point', '📡'],
  ['disco', '💾'], ['ssd', '💾'], ['memoria', '💾'], ['celular', '📱']
];

export function iconoProducto(nombre: string, categoria: string): string {
  const n = clave(nombre);
  const encontrado = ICONOS.find(([palabra]) => n.includes(palabra));
  return encontrado ? encontrado[1] : iconoCategoria(categoria);
}

export function claseCategoria(categoria: string): string {
  const c = clave(categoria);
  return ['computadoras', 'perifericos', 'redes'].includes(c) ? 'cat-' + c : 'cat-otro';
}
