# Inventario P1 – CRUD en Angular con rutas y decoradores

Taller de **Programación 1** · Universidad Central del Ecuador (UCE)
**Autor:** Francisco Xavier Pástor Ortega


## ✦ Versión 3 · StockLab: login, roles, carrito y panel de administrador

Mejora del inventario con **autenticación por roles**, **tienda con carrito**, **pedidos**, **panel de administrador** con rutas hijas (`children`) y **reportes**. Todo conectado a **FastAPI + MongoDB Atlas**.

### Funcionalidades

| Rol | Qué puede hacer |
|-----|-----------------|
| Visitante | Ver inicio, catálogo y detalle. Al agregar al carrito se le pide iniciar sesión. |
| **Cliente** | Registrarse (modal), iniciar sesión (modal), agregar al carrito, confirmar pedidos y ver **Mis pedidos** (Pedido 1, 2, 3…). |
| **Admin** | Al iniciar sesión entra a `/admin`: **Usuarios** (cambiar rol, eliminar), **Pedidos** (detalle y estado), **Productos** (CRUD con modal) y **Reportes** (extra). |

- **Registro:** nombre, apellido, email, password y edad. Siempre se crea con rol `cliente`; solo un admin puede volver admin a otro usuario.
- **Login:** la API devuelve un **token** que Angular guarda en `localStorage` y envía en cada petición (`Authorization: Bearer …`) mediante un **interceptor**.
- **Contraseñas:** se guardan cifradas (PBKDF2 con sal), nunca en texto plano.
- **Carrito:** controla el stock disponible; al confirmar, la API descuenta el stock y guarda el pedido. Si el admin cancela un pedido, el stock regresa.
- **Reportes (extra):** ventas totales, ticket promedio, ventas de 7 días, productos más vendidos, ventas por categoría, pedidos por estado y stock bajo. Se puede imprimir o guardar como PDF.
- **Diseño (extra):** estilo propio “boutique tecnológica” (vino, crema y dorado), hecho solo con CSS.

### Cuentas de prueba (se crean solas al encender el backend)

| Rol | Email | Password |
|-----|-------|----------|
| Admin | `admin@stocklab.com` | `Admin123` |
| Cliente | `cliente@stocklab.com` | `Cliente123` |

### Rutas de Angular

| Ruta | Pantalla |
|------|----------|
| `/` | Inicio |
| `/productos` | Catálogo con carrito |
| `/productos/:id` | Detalle |
| `/admin/usuarios` | Panel admin · Usuarios (protegida con `adminGuard`) |
| `/admin/pedidos` | Panel admin · Pedidos |
| `/admin/productos` | Panel admin · Productos |
| `/admin/reportes` | Panel admin · Reportes |

### Rutas nuevas de la API

| Método | Ruta | Quién |
|--------|------|-------|
| POST | `/auth/registro` | público |
| POST | `/auth/login` | público |
| GET | `/auth/yo` | con sesión |
| POST | `/auth/logout` | con sesión |
| POST | `/pedidos` | con sesión |
| GET | `/pedidos/mios` | con sesión |
| GET | `/pedidos` | admin |
| PUT | `/pedidos/{id}/estado` | admin |
| GET | `/usuarios` | admin |
| PUT | `/usuarios/{id}/rol` | admin |
| DELETE | `/usuarios/{id}` | admin |
| GET | `/reportes` | admin |
| POST/PUT/DELETE | `/productos…` | admin |

### Flujogramas

Los diagramas están en [`docs/flujogramas.md`](docs/flujogramas.md), escritos en **Mermaid** (GitHub los dibuja solo).

**Flujo técnico del administrador**

![Flujo del administrador](docs/img/flujo-admin.png)

**Flujo del cliente**

![Flujo del cliente](docs/img/flujo-cliente.png)

**Flujo de una petición (componente → servicio → interceptor → API → MongoDB)**

![Flujo técnico](docs/img/flujo-tecnico.png)

### Capturas

| | |
|---|---|
| ![Inicio](capturas/v3/01-inicio.png) | ![Catálogo](capturas/v3/02-catalogo.png) |
| ![Login](capturas/v3/03-login.png) | ![Registro](capturas/v3/04-registro.png) |
| ![Carrito](capturas/v3/06-carrito.png) | ![Mis pedidos](capturas/v3/07-mis-pedidos.png) |
| ![Admin usuarios](capturas/v3/08-admin-usuarios.png) | ![Admin pedido](capturas/v3/09-admin-pedido-modal.png) |
| ![Admin productos](capturas/v3/10-admin-nuevo-producto.png) | ![Reportes](capturas/v3/12-admin-reportes.png) |

---

## Descripción

Aplicación web de inventario hecha con Angular. Permite **listar, buscar, filtrar, ordenar, crear, ver detalle, editar y eliminar** productos, y consultar estadísticas de precios. Los datos se guardan en el navegador con `localStorage`, por lo que no necesita servidor.

El trabajo se entregó en **dos versiones** dentro de este mismo repositorio:

1. **Versión base** (primer commit): el CRUD completo con las 10 pruebas funcionales obligatorias.
2. **Versión con retos** (segundo commit): los 6 retos complementarios del taller.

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
| `/productos` | Listado, búsqueda, filtro por categoría, orden por precio y total del inventario |
| `/productos/nuevo` | Formulario para crear |
| `/productos/editar/:id` | Formulario para editar |
| `/productos/:id` | Detalle de un producto |
| `/estadisticas` | Precio promedio y precio máximo |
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
    │   ├── producto-detalle/
    │   └── estadisticas/      # promedio y máximo de precios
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

El servicio guarda la lista en `localStorage` con la clave `p1_inventario_productos`. Si no hay datos guardados, carga **15 productos iniciales** en 3 categorías (Computadoras, Perifericos y Redes): **Total: 15 · Valor del inventario: $16094**.

En la versión base eran 5 productos (Laptop, Mouse, Teclado, Monitor y Router; Total 5 · $9284).

## Validaciones del formulario

- Nombre: obligatorio, mínimo 2 caracteres y **no puede repetirse** (se ignoran mayúsculas, minúsculas y espacios en los extremos)
- Categoría: obligatoria
- Precio: mayor que 0
- Stock: no puede ser negativo
- El botón **Guardar** se desactiva mientras el formulario sea inválido

## Pruebas funcionales obligatorias

Se hicieron con la **versión base**, que cargaba 5 productos iniciales. Con la versión de retos el inventario inicial tiene 15 productos, pero el comportamiento de cada prueba es el mismo.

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

## Retos complementarios

| Reto | Qué hace | Dónde está |
|------|----------|------------|
| 1 | 15 productos iniciales clasificados en 3 categorías | `services/productos.ts` |
| 2 | Filtro por categoría, junto con la búsqueda por nombre | `pages/productos` |
| 3 | Contador de productos con stock menor a 5 | `pages/productos` |
| 4 | Impide nombres repetidos ignorando mayúsculas y minúsculas | `services/productos.ts` (`existeNombre`) y `pages/producto-formulario` |
| 5 | Botón para ordenar por precio ascendente y descendente | `pages/productos` |
| 6 | Página `/estadisticas` con promedio y máximo de precio | `pages/estadisticas` |

## Evidencias de la versión base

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

## Evidencias de los retos

### Retos 1 y 3: 15 productos y contador de stock bajo
![Listado con 15 productos](capturas/09-listado-15.png)

### Reto 2: filtro por categoría
![Filtro por categoría](capturas/10-filtro-categoria.png)

### Reto 5: orden por precio
![Orden por precio](capturas/11-orden-precio.png)

### Reto 4: nombre repetido
![Nombre repetido](capturas/12-nombre-repetido.png)

### Reto 6: estadísticas
![Estadísticas de precios](capturas/13-estadisticas.png)

## Seguridad

El proyecto no contiene credenciales ni claves. Los archivos de `environment` solo guardan el nombre de la clave de `localStorage` y una URL local de ejemplo que no se usa.
## Conexión con FastAPI y MongoDB Atlas

La aplicación ya no guarda los datos en `localStorage`. Ahora consume una **API REST hecha con FastAPI**, que guarda los productos en **MongoDB Atlas** (base de datos en la nube). No hace falta instalar MongoDB ni Docker.

### Arquitectura

```
environment.ts  →  ProductosApi (servicio)  →  Componentes (pantallas)
   (apiUrl)          HttpClient: GET/POST/        listado, formulario,
                     PUT/DELETE                   detalle, estadísticas
                          │
                          ▼  HTTP + JSON
                  FastAPI (backend/main.py)  →  MongoDB Atlas
```

### Rutas de la API

| Método | Ruta | Qué hace |
|--------|------|----------|
| GET | `/productos` | Lista todos |
| GET | `/productos/buscar?nombre=` | Busca por parte del nombre |
| GET | `/productos/stock-bajo` | Productos con stock menor a 5 |
| GET | `/productos/{id}` | Trae un producto |
| POST | `/productos` | Crea un producto |
| PUT | `/productos/{id}` | Modifica un producto |
| DELETE | `/productos/{id}` | Elimina un producto |
| GET | `/inventario/valor` | Valor total del inventario |

### Cómo ejecutarlo

1. En `backend/`, copiar `.env.example` como `.env` y pegar el enlace de MongoDB Atlas en `MONGO_URL`.
2. Encender el backend:

```
cd backend
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m uvicorn main:app --reload
```

3. En otra terminal, en la raíz del proyecto:

```
npm install
ng serve --open
```

La API queda en `http://127.0.0.1:8000` (documentación automática en `/docs`) y Angular en `http://localhost:4200`.

El archivo `.env` no se sube a GitHub porque contiene la contraseña de la base de datos.
