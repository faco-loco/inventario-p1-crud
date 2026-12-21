# Flujogramas de StockLab

Los diagramas están escritos en **Mermaid**. GitHub los dibuja automáticamente al abrir este archivo.
Para editarlos se cambia el texto entre ` ```mermaid ` y ` ``` `.

Simbología: **óvalo** = inicio/fin · **rectángulo** = acción · **rombo** = decisión.

---

## 1. Flujo técnico del administrador

```mermaid
flowchart TD
    A([Inicio]) --> B[Abrir StockLab]
    B --> C[Clic en Login]
    C --> D[/Modal de login: email y password/]
    D --> E[Angular envía POST /auth/login]
    E --> F{¿Email y password correctos?}
    F -- No --> G[API responde 401: Correo o contraseña incorrectos]
    G --> D
    F -- Sí --> H[API crea un token y lo guarda en la colección sesiones]
    H --> I[Angular guarda token y usuario en localStorage]
    I --> J{¿Rol del usuario?}
    J -- cliente --> K[Se queda en la tienda]
    J -- admin --> L[Router navega a /admin]
    L --> M{adminGuard: ¿es admin?}
    M -- No --> K
    M -- Sí --> N[Panel admin con menú lateral]
    N --> O{¿Qué sección elige?}
    O -- Usuarios --> P[GET /usuarios: ver, cambiar rol, eliminar]
    O -- Pedidos --> Q[GET /pedidos: ver detalle y cambiar estado]
    O -- Productos --> R[CRUD de productos con modal: POST / PUT / DELETE]
    O -- Reportes --> S[GET /reportes: ventas, top productos, stock bajo]
    P --> T{¿Cerrar sesión?}
    Q --> T
    R --> T
    S --> T
    T -- No --> O
    T -- Sí --> U[POST /auth/logout: se borra el token]
    U --> V([Fin])
```

---

## 2. Flujo del cliente (registro, login, carrito y pedido)

```mermaid
flowchart TD
    A([Inicio]) --> B[Entra al catálogo de productos]
    B --> C[Clic en + Agregar al carrito]
    C --> D{¿Inició sesión?}
    D -- No --> E[Se abre el modal de Login]
    E --> F{¿Tiene cuenta?}
    F -- No --> G[/Modal de Registro: nombre, apellido, email, password, edad/]
    G --> H[POST /auth/registro: se crea con rol cliente]
    H --> I{¿Email ya registrado?}
    I -- Sí --> G
    I -- No --> J[Se abre el Login con el email ya escrito]
    F -- Sí --> J
    J --> K[POST /auth/login: recibe el token]
    K --> C
    D -- Sí --> L{¿Hay stock?}
    L -- No --> M[Aviso: no hay más stock]
    L -- Sí --> N[El producto entra al carrito]
    N --> O{¿Seguir comprando?}
    O -- Sí --> C
    O -- No --> P[/Modal del carrito: cantidades y total/]
    P --> Q[Clic en Confirmar pedido]
    Q --> R[POST /pedidos con el token]
    R --> S{¿Alcanza el stock en MongoDB?}
    S -- No --> T[Error 409 y se actualiza el carrito]
    T --> P
    S -- Sí --> U[Se descuenta el stock y se guarda el pedido]
    U --> V[Pestaña Mis pedidos: Pedido 1, 2, 3...]
    V --> W([Fin])
```

---

## 3. Flujo técnico de una petición (arquitectura)

Ejemplo: el administrador elimina un producto.

```mermaid
sequenceDiagram
    actor Admin
    participant C as Componente<br/>AdminProductos
    participant S as Servicio<br/>ProductosApi
    participant I as Interceptor<br/>authInterceptor
    participant A as API FastAPI<br/>main.py
    participant D as MongoDB Atlas

    Admin->>C: Clic en Eliminar y confirma en el modal
    C->>S: api.eliminar(id)
    S->>I: DELETE {apiUrl}/productos/{id}
    Note over S: apiUrl viene del environment
    I->>A: agrega Authorization: Bearer token
    A->>D: busca el token en sesiones
    D-->>A: usuario con rol admin
    Note over A: solo_admin deja pasar
    A->>D: coleccion.delete_one(id)
    D-->>A: deleted_count = 1
    A-->>C: 200 OK, mensaje Producto eliminado
    C->>C: recarga la tabla y muestra un aviso
```

---

## 4. Arquitectura general

```mermaid
flowchart LR
    subgraph Angular [Frontend Angular]
        ENV[environment.ts<br/>apiUrl] --> SRV[Servicios<br/>Auth, Productos, Pedidos,<br/>Usuarios, Reportes, Carrito]
        SRV --> INT[Interceptor<br/>agrega el token]
        SRV --> CMP[Componentes<br/>layouts, páginas, modales]
        GRD[adminGuard] --> CMP
    end
    INT -- HTTP + JSON --> API
    subgraph Backend [Backend Python]
        API[FastAPI<br/>main.py] --> DEP[Dependencias<br/>usuario_actual / solo_admin]
    end
    API -- PyMongo --> DB[(MongoDB Atlas<br/>usuarios, sesiones,<br/>productos, pedidos)]
```
