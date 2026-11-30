# Inventario P1 – CRUD en Angular con rutas y decoradores

Taller de **Programación 1** · Universidad Central del Ecuador (UCE)
**Autor:** Francisco Xavier Pástor Ortega

## Descripción

Aplicación web de inventario hecha con Angular. Permite **listar, buscar, crear, ver detalle, editar y eliminar** productos. Los datos se guardan en el navegador con `localStorage`, por lo que no necesita servidor.

## Tecnologías

- Angular 22 (componentes standalone)
- TypeScript
- Angular Router (rutas, parámetro `:id`, ruta comodín)
- Formularios reactivos (`FormGroup`, `FormControl`, `Validators`)
- `localStorage` para persistencia

## Instalación y ejecución

Requisitos: Node.js (versión compatible con Angular 22) y Angular CLI.

```bash
npm install
ng serve
```

Abrir en el navegador: <http://localhost:4200/productos>

## Rutas

| Ruta | Pantalla |
|------|----------|
| `/` | Inicio |
| `/productos` | Listado, búsqueda y total del inventario |
| `/productos/nuevo` | Formulario para crear |
| `/productos/editar/:id` | Formulario para editar |
| `/productos/:id` | Detalle de un producto |
| `**` | Cualquier ruta desconocida redirige al inicio |

## Estructura del proyecto

```text
src/
├── environments/              # environment.ts y environment.development.ts
└── app/
    ├── models/producto.ts     # interface Producto y tipo ProductoEntrada
    ├── services/productos.ts  # ProductosService (CRUD + localStorage)
    ├── components/
    │   └── producto-tarjeta/  # tarjeta reutilizable (@Input / @Output)
    ├── pages/
    │   ├── inicio/
    │   ├── productos/         # listado
    │   ├── producto-formulario/  # crear y editar
    │   └── producto-detalle/
    ├── app.routes.ts          # definición de rutas
    ├── app.config.ts          # provideRouter(routes)
    ├── app.ts / app.html      # componente raíz con menú y <router-outlet />
```

## Decoradores usados

| Decorador | Dónde | Para qué |
|-----------|-------|----------|
| `@Component` | páginas y tarjeta | Define plantilla, selector e imports del componente |
| `@Injectable({ providedIn: 'root' })` | `ProductosService` | Un único servicio compartido, inyectado con `inject()` |
| `@Input({ required: true })` | `producto-tarjeta` | Recibe el producto desde el listado |
| `@Output` + `EventEmitter` | `producto-tarjeta` | Avisa al listado cuando se pide editar o borrar |

## Persistencia

El servicio guarda la lista en `localStorage` con la clave `p1_inventario_productos`. Si no hay datos guardados, carga 5 productos iniciales: Laptop, Mouse, Teclado, Monitor y Router "**Total: 5 · Valor del inventario: $9284**".

## Validaciones del formulario

- Nombre: obligatorio, mínimo 2 caracteres
- Categoría: obligatoria
- Precio: mayor que 0
- Stock: no puede ser negativo
- El botón **Guardar** se desactiva mientras el formulario sea inválido

## Pruebas funcionales

| # | Prueba | Resultado esperado | Resultado | Evidencia |
|---|--------|--------------------|-----------|-----------|
| 1 | Abrir `/` y pasar a `/productos` con el menú | Cambia a `/productos` | ✅ Correcto | — |
| 2 | Ver 5 registros iniciales y total | 5 productos, Total 5 · $9284 | ✅ Correcto | `01-listado.png` |
| 3 | Crear un producto y comprobarlo en la lista | Aparece Auriculares; Total 6 · $9584 | ✅ Correcto | — |
| 4 | Buscar por parte del nombre | `lap` deja solo Laptop | ✅ Correcto | `08-busqueda.png` |
| 5 | Abrir `/productos/1` | Muestra el detalle de Laptop | ✅ Correcto | `03-detalle.png` |
| 6 | Editar precio y stock y volver a la lista | Precio 30 y stock 20; Total 6 · $9884 | ✅ Correcto | `04-edicion.png` |
| 7 | Eliminar tras aceptar la confirmación | El producto desaparece; Total 5 · $9284 | ✅ Correcto | `05-eliminacion.png` |
| 8 | Recargar el navegador | Los datos se mantienen (localStorage) | ✅ Correcto | — |
| 9 | Precio negativo, stock negativo y nombre vacío | Mensajes de error y Guardar desactivado | ✅ Correcto | `02-formulario.png` |
| 10 | Abrir `/productos/999` y una ruta desconocida | `/999` avisa que no existe; `/abc` va al inicio | ✅ Correcto | `06-producto-999.png`, `07-ruta-desconocida.png` |

## Evidencias

### Listado
![Listado de productos](capturas/01-listado.png)

### Formulario con validaciones
![Formulario con errores](capturas/02-formulario.png)

### Detalle
![Detalle de un producto](capturas/03-detalle.png)

### Edición
![Edición de un producto](capturas/04-edicion.png)

### Eliminación
![Confirmación de eliminación](capturas/05-eliminacion.png)

### Producto inexistente (`/productos/999`)
![Producto inexistente](capturas/06-producto-999.png)

### Ruta desconocida (`/abc`)
![Ruta desconocida](capturas/07-ruta-desconocida.png)

### Búsqueda
![Búsqueda por nombre](capturas/08-busqueda.png)

## Seguridad

El proyecto no contiene credenciales ni claves. Los archivos de `environment` solo guardan el nombre de la clave de `localStorage` y una URL local de ejemplo que no se usa.