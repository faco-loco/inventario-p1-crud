# Inventario P1 · StockLab

Taller de **Programación 1** · Universidad Central del Ecuador (UCE)<br>
**Autor:** Francisco Xavier Pástor Ortega

## Descripción

StockLab es una tienda e inventario web hecha con **Angular**, conectada a una API en **FastAPI** que guarda los datos en **MongoDB Atlas**. Tiene login con dos roles, carrito de compras, pedidos, un panel de administrador con rutas hijas (`children`) y reportes.

El proyecto creció por versiones dentro de este mismo repositorio:

| Versión | Qué agregó | Dónde guarda los datos |
|---------|------------|------------------------|
| 1. Base | CRUD con rutas y decoradores | `localStorage` |
| 2. Retos | Filtro, orden, nombre único y estadísticas | `localStorage` |
| **3. StockLab (actual)** | API, base de datos, login por roles, carrito, pedidos, panel admin y reportes | **MongoDB Atlas** |

Todo lo que sigue describe la **versión actual**. Las versiones 1 y 2 están en el [historial](#historial-versiones-1-y-2), al final.

## Funcionalidades

| Rol | Qué puede hacer |
|-----|-----------------|
| Visitante | Ver inicio, catálogo y detalle. Al agregar al carrito se le pide iniciar sesión. |
| **Cliente** | Registrarse (modal), iniciar sesión (modal), agregar al carrito, confirmar pedidos y ver **Mis pedidos**. |
| **Admin** | Al iniciar sesión entra a `/admin`: **Usuarios** (cambiar rol, eliminar), **Pedidos** (detalle y estado), **Productos** (CRUD con modal) y **Reportes** (extra). |

- **Registro:** nombre, apellido, email, password y edad. Siempre se crea con rol `cliente`; solo un admin puede volver admin a otro usuario.
- **Login:** la API devuelve un **token**. Angular lo guarda en `localStorage` y un **interceptor** lo envía en cada petición (`Authorization: Bearer …`).
- **Carrito:** controla el stock disponible. Al confirmar, la API descuenta el stock y guarda el pedido. Si el admin cancela un pedido, el stock regresa.
- **Reportes (extra):** ventas totales, ticket promedio, ventas de 7 días, productos más vendidos, ventas por categoría, pedidos por estado y stock bajo. Se puede imprimir o guardar como PDF.
- **Diseño (extra):** estilo propio "boutique tecnológica" (vino, crema y dorado), hecho solo con CSS.

### Cuentas de prueba (se crean solas al encender el backend)

| Rol | Email | Password |
|-----|-------|----------|
| Admin | `admin@stocklab.com` | `Admin123` |
| Cliente | `cliente@stocklab.com` | `Cliente123` |

## Arquitectura

```
environment.ts  →  Servicios  →  Componentes (pantallas y modales)
   (apiUrl)            │
                       ▼
                 Interceptor (agrega el token)
                       │  HTTP + JSON
                       ▼
             FastAPI (backend/main.py)  →  MongoDB Atlas
              revisa el token y el rol      usuarios, sesiones,
                                            productos y pedidos
```

El `adminGuard` controla la entrada a `/admin` en Angular, y `solo_admin` vuelve a comprobar el rol en la API.

## Tecnologías

- **Frontend:** Angular 22 (componentes standalone, signals), TypeScript, Angular Router, formularios reactivos y `HttpClient`
- **Backend:** Python, FastAPI, Pydantic y PyMongo
- **Base de datos:** MongoDB Atlas (en la nube, no hace falta instalar MongoDB)

## Cómo ejecutarlo

Requisitos: Node.js compatible con Angular 22, Angular CLI y Python 3.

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

## Estructura del proyecto

```text
backend/
├── main.py                    # API: conexión, modelos, seguridad y 20 rutas
├── requirements.txt
└── .env.example               # modelo del archivo .env
docs/
└── flujogramas.md             # diagramas en Mermaid
src/
├── environments/              # apiUrl e intervaloSyncMs
├── styles.css                 # todo el diseño
└── app/
    ├── models/                # producto, usuario, pedido, reporte
    ├── services/              # auth, carrito, ui y los servicios de la API
    │   ├── auth.interceptor.ts  # agrega el token a cada petición
    │   └── auth.guards.ts       # adminGuard
    ├── components/            # modal, login, registro, carrito y tarjeta
    ├── layouts/               # tienda-layout y admin-layout
    ├── pages/
    │   ├── inicio/
    │   ├── productos/         # catálogo
    │   ├── producto-detalle/
    │   └── admin/             # usuarios, pedidos, productos, reportes
    ├── utils/categorias.ts    # íconos y colores
    ├── app.routes.ts          # rutas y children
    └── app.config.ts          # router, HttpClient e interceptor
```

## Rutas de Angular

| Ruta | Pantalla |
|------|----------|
| `/` | Inicio |
| `/productos` | Catálogo con carrito |
| `/productos/:id` | Detalle |
| `/admin/usuarios` | Panel admin · Usuarios |
| `/admin/pedidos` | Panel admin · Pedidos |
| `/admin/productos` | Panel admin · Productos |
| `/admin/reportes` | Panel admin · Reportes |
| `**` | Cualquier otra ruta redirige al inicio |

Las rutas de `/admin` son hijas (`children`) y están protegidas con `adminGuard`.

## Rutas de la API

| Método | Ruta | Qué hace | Quién |
|--------|------|----------|-------|
| POST | `/auth/registro` | Crea una cuenta de cliente | público |
| POST | `/auth/login` | Inicia sesión y devuelve el token | público |
| GET | `/auth/yo` | Datos del usuario del token | con sesión |
| POST | `/auth/logout` | Borra el token | con sesión |
| GET | `/productos` | Lista todos | público |
| GET | `/productos/buscar?nombre=` | Busca por parte del nombre | público |
| GET | `/productos/stock-bajo` | Productos con stock menor a 5 | público |
| GET | `/productos/{id}` | Trae un producto | público |
| POST | `/productos` | Crea un producto | admin |
| PUT | `/productos/{id}` | Modifica un producto | admin |
| DELETE | `/productos/{id}` | Elimina un producto | admin |
| GET | `/inventario/valor` | Valor total del inventario | público |
| POST | `/pedidos` | Registra la compra del carrito | con sesión |
| GET | `/pedidos/mios` | Pedidos del usuario | con sesión |
| GET | `/pedidos` | Todos los pedidos | admin |
| PUT | `/pedidos/{id}/estado` | Cambia el estado | admin |
| GET | `/usuarios` | Lista usuarios | admin |
| PUT | `/usuarios/{id}/rol` | Cambia el rol | admin |
| DELETE | `/usuarios/{id}` | Elimina un usuario | admin |
| GET | `/reportes` | Ventas, más vendidos y stock bajo | admin |

## Decoradores usados

| Decorador | Dónde | Para qué |
|-----------|-------|----------|
| `@Component` | páginas, layouts, modales y tarjeta | Define plantilla, selector e imports del componente |
| `@Service()` | servicios | Registra la clase para usarla con `inject()` |
| `@Input()` | `modal` y `producto-tarjeta` | Recibe datos del componente padre |
| `@Output()` + `EventEmitter` | `modal` y `producto-tarjeta` | Avisa al componente padre |
| `@HostListener` | `modal` | Cierra el modal con la tecla Escape |
| `@app.get`, `@app.post`, `@app.put`, `@app.delete` | `backend/main.py` | Asocian una función de Python con una ruta de la API |

## Validaciones

- **Registro:** nombre y apellido de mínimo 2 letras, email válido y sin repetir, password de mínimo 6 caracteres y edad entre 1 y 120
- **Producto:** nombre de mínimo 2 caracteres y sin repetir (ignora mayúsculas), categoría obligatoria, precio mayor que 0 y stock no negativo
- **Pedido:** la API vuelve a comprobar que alcance el stock

Las reglas están en los formularios de Angular y también en la API, con Pydantic.

## Flujogramas

Los diagramas están en [`docs/flujogramas.md`](docs/flujogramas.md), escritos en **Mermaid** (GitHub los dibuja solo).

**Flujo técnico del administrador**

![Flujo del administrador](docs/img/flujo-admin.png)

**Flujo del cliente**

![Flujo del cliente](docs/img/flujo-cliente.png)

**Flujo de una petición (componente → servicio → interceptor → API → MongoDB)**

![Flujo técnico](docs/img/flujo-tecnico.png)

## Capturas

| | |
|---|---|
| ![Inicio](capturas/v3/01-inicio.png) | ![Catálogo](capturas/v3/02-catalogo.png) |
| ![Login](capturas/v3/03-login.png) | ![Registro](capturas/v3/04-registro.png) |
| ![Carrito](capturas/v3/06-carrito.png) | ![Mis pedidos](capturas/v3/07-mis-pedidos.png) |
| ![Admin usuarios](capturas/v3/08-admin-usuarios.png) | ![Admin pedido](capturas/v3/09-admin-pedido-modal.png) |
| ![Admin productos](capturas/v3/10-admin-nuevo-producto.png) | ![Reportes](capturas/v3/12-admin-reportes.png) |

## Seguridad

- Las contraseñas se guardan con **hash** (PBKDF2 con sal), nunca en texto plano.
- La API comprueba el token y el rol en cada ruta protegida: responde 401 si no hay sesión y 403 si no es admin.
- El archivo `backend/.env`, con el enlace de la base de datos, no se sube a GitHub.
- Los archivos de `environment` no contienen contraseñas.

## Historial: versiones 1 y 2

Estas secciones documentan las entregas anteriores del taller, cuando la aplicación guardaba los datos en `localStorage` y todavía no tenía API ni base de datos.

<details>
<summary><b>Ver pruebas, retos y evidencias de las versiones 1 y 2</b></summary>

### Rutas de esas versiones

| Ruta | Pantalla |
|------|----------|
| `/productos/nuevo` | Formulario para crear |
| `/productos/editar/:id` | Formulario para editar |
| `/estadisticas` | Precio promedio y precio máximo |

En la versión actual, crear y editar se hacen en un modal del panel admin, y las estadísticas pasaron a **Reportes**.

### Persistencia

El servicio guarda la lista en `localStorage` con la clave `p1_inventario_productos`. Si no hay datos guardados, carga **15 productos iniciales** en 3 categorías (Computadoras, Perifericos y Redes): **Total: 15 · Valor del inventario: $16094**.

En la versión base eran 5 productos (Laptop, Mouse, Teclado, Monitor y Router; Total 5 · $9284).

### Pruebas funcionales obligatorias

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

### Retos complementarios

| Reto | Qué hace | Dónde está |
|------|----------|------------|
| 1 | 15 productos iniciales clasificados en 3 categorías | `services/productos.ts` |
| 2 | Filtro por categoría, junto con la búsqueda por nombre | `pages/productos` |
| 3 | Contador de productos con stock menor a 5 | `pages/productos` |
| 4 | Impide nombres repetidos ignorando mayúsculas y minúsculas | `services/productos.ts` (`existeNombre`) y `pages/producto-formulario` |
| 5 | Botón para ordenar por precio ascendente y descendente | `pages/productos` |
| 6 | Página `/estadisticas` con promedio y máximo de precio | `pages/estadisticas` |

### Evidencias de la versión base

#### Listado
![Listado de productos](capturas/01-listado.png)

#### Formulario con validaciones
![Formulario con errores](capturas/02-formulario.png)

#### Detalle
![Detalle de un producto](capturas/03-detalle.png)

#### Edición
![Edición de un producto](capturas/04-edicion.png)

#### Eliminación
![Confirmación de eliminación](capturas/05-eliminacion.png)

#### Producto inexistente (`/productos/999`)
![Producto inexistente](capturas/06-producto-999.png)

#### Ruta desconocida (`/abc`)
![Ruta desconocida](capturas/07-ruta-desconocida.png)

#### Búsqueda
![Búsqueda por nombre](capturas/08-busqueda.png)

### Evidencias de los retos

#### Retos 1 y 3: 15 productos y contador de stock bajo
![Listado con 15 productos](capturas/09-listado-15.png)

#### Reto 2: filtro por categoría
![Filtro por categoría](capturas/10-filtro-categoria.png)

#### Reto 5: orden por precio
![Orden por precio](capturas/11-orden-precio.png)

#### Reto 4: nombre repetido
![Nombre repetido](capturas/12-nombre-repetido.png)

#### Reto 6: estadísticas
![Estadísticas de precios](capturas/13-estadisticas.png)

</details>
