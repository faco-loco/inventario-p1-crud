"""API de StockLab: FastAPI + MongoDB Atlas.

Colecciones en la base de datos "inventario_p1":
  usuarios   -> personas registradas (rol "admin" o "cliente")
  sesiones   -> tokens de las personas que iniciaron sesión
  productos  -> el inventario
  pedidos    -> compras hechas desde el carrito

Rutas:
  AUTENTICACIÓN (públicas)
    POST   /auth/registro              crea una cuenta de cliente
    POST   /auth/login                 inicia sesión y devuelve un token
    GET    /auth/yo                    datos del usuario del token
    POST   /auth/logout                cierra la sesión

  PRODUCTOS (ver: público | crear, editar, eliminar: solo admin)
    GET    /productos                  lista todos
    GET    /productos/buscar?nombre=   busca por parte del nombre
    GET    /productos/stock-bajo       productos con stock menor a 5
    GET    /productos/{id}             un producto
    POST   /productos                  crea            (admin)
    PUT    /productos/{id}             modifica        (admin)
    DELETE /productos/{id}             elimina         (admin)
    GET    /inventario/valor           valor total del inventario

  PEDIDOS
    POST   /pedidos                    el cliente compra lo del carrito
    GET    /pedidos/mios               pedidos del usuario que inició sesión
    GET    /pedidos                    todos los pedidos       (admin)
    PUT    /pedidos/{id}/estado        cambia el estado        (admin)

  USUARIOS (solo admin)
    GET    /usuarios                   lista usuarios
    PUT    /usuarios/{id}/rol          cambia el rol
    DELETE /usuarios/{id}              elimina un usuario

  REPORTES (solo admin)
    GET    /reportes                   ventas, top productos, estados, etc.
"""
import hashlib
import os
import re
import secrets
from collections import defaultdict
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
from typing import Literal

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from pymongo import MongoClient

# ===================================================================
# 1. CONEXIÓN CON MONGODB
# ===================================================================
# Lee backend/.env (ahí está la dirección de MongoDB Atlas con la
# contraseña). Ese archivo NO se sube a GitHub.
load_dotenv()

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")

cliente = MongoClient(MONGO_URL, serverSelectionTimeoutMS=10000)
db = cliente["inventario_p1"]

coleccion = db["productos"]          # productos (mismo nombre que antes)
usuarios_col = db["usuarios"]
sesiones_col = db["sesiones"]
pedidos_col = db["pedidos"]

LIMITE_STOCK_BAJO = 5

PRODUCTOS_INICIALES = [
    {"id": 1, "nombre": "Laptop", "categoria": "Computadoras", "precio": 750, "stock": 10},
    {"id": 2, "nombre": "Mouse", "categoria": "Perifericos", "precio": 18, "stock": 3},
    {"id": 3, "nombre": "Teclado", "categoria": "Perifericos", "precio": 30, "stock": 15},
    {"id": 4, "nombre": "Monitor", "categoria": "Computadoras", "precio": 190, "stock": 4},
    {"id": 5, "nombre": "Router", "categoria": "Redes", "precio": 65, "stock": 8},
    {"id": 6, "nombre": "Tablet", "categoria": "Computadoras", "precio": 320, "stock": 6},
    {"id": 7, "nombre": "Impresora", "categoria": "Computadoras", "precio": 140, "stock": 2},
    {"id": 8, "nombre": "PC de escritorio", "categoria": "Computadoras", "precio": 520, "stock": 5},
    {"id": 9, "nombre": "Audifonos", "categoria": "Perifericos", "precio": 25, "stock": 20},
    {"id": 10, "nombre": "Webcam", "categoria": "Perifericos", "precio": 40, "stock": 7},
    {"id": 11, "nombre": "Parlantes", "categoria": "Perifericos", "precio": 35, "stock": 3},
    {"id": 12, "nombre": "Switch", "categoria": "Redes", "precio": 48, "stock": 6},
    {"id": 13, "nombre": "Cable de red", "categoria": "Redes", "precio": 6, "stock": 50},
    {"id": 14, "nombre": "Repetidor WiFi", "categoria": "Redes", "precio": 28, "stock": 4},
    {"id": 15, "nombre": "Access Point", "categoria": "Redes", "precio": 85, "stock": 5},
]

# Cuentas que se crean solas la primera vez (para poder entrar y probar).
ADMIN_INICIAL = {
    "nombre": "Admin", "apellido": "StockLab", "email": "admin@stocklab.com",
    "password": "Admin123", "edad": 25, "rol": "admin",
}
CLIENTE_DEMO = {
    "nombre": "Cliente", "apellido": "Demo", "email": "cliente@stocklab.com",
    "password": "Cliente123", "edad": 20, "rol": "cliente",
}

ESTADOS_PEDIDO = ("pendiente", "enviado", "entregado", "cancelado")


# ===================================================================
# 2. MODELOS (Pydantic valida lo que entra y sale de la API)
# ===================================================================
class ProductoNuevo(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    nombre: str = Field(min_length=2)
    categoria: str = Field(min_length=1)
    precio: float = Field(gt=0)
    stock: int = Field(ge=0)


class Producto(ProductoNuevo):
    id: int


class RespuestaLista(BaseModel):
    total: int
    productos: list[Producto]


class RespuestaValor(BaseModel):
    valor_total: float


class RespuestaOperacion(BaseModel):
    mensaje: str
    producto: Producto | None = None


# ----- Usuarios -----
class Registro(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    nombre: str = Field(min_length=2)
    apellido: str = Field(min_length=2)
    email: str = Field(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    password: str = Field(min_length=6)
    edad: int = Field(ge=1, le=120)


class Login(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    email: str
    password: str


class Usuario(BaseModel):
    id: int
    nombre: str
    apellido: str
    email: str
    edad: int
    rol: Literal["admin", "cliente"]


class RespuestaLogin(BaseModel):
    token: str
    usuario: Usuario


class CambioRol(BaseModel):
    rol: Literal["admin", "cliente"]


# ----- Pedidos -----
class ItemCarrito(BaseModel):
    producto_id: int
    cantidad: int = Field(ge=1)


class PedidoNuevo(BaseModel):
    items: list[ItemCarrito] = Field(min_length=1)


class CambioEstado(BaseModel):
    estado: Literal["pendiente", "enviado", "entregado", "cancelado"]


# ===================================================================
# 3. FUNCIONES DE AYUDA
# ===================================================================
def siguiente_id(col) -> int:
    """Devuelve el id que sigue en una colección (1, 2, 3...)."""
    ultimo = col.find_one(sort=[("id", -1)])
    return ultimo["id"] + 1 if ultimo else 1


def cifrar_password(password: str) -> str:
    """Guarda la contraseña cifrada (nunca en texto plano).
    Se usa PBKDF2 con una 'sal' aleatoria: aunque dos personas tengan
    la misma contraseña, el resultado guardado es distinto."""
    sal = secrets.token_hex(16)
    hash_ = hashlib.pbkdf2_hmac("sha256", password.encode(), sal.encode(), 100_000).hex()
    return f"{sal}${hash_}"


def verificar_password(password: str, guardada: str) -> bool:
    sal, hash_ = guardada.split("$")
    nuevo = hashlib.pbkdf2_hmac("sha256", password.encode(), sal.encode(), 100_000).hex()
    return secrets.compare_digest(nuevo, hash_)


def crear_usuario(datos: dict) -> dict:
    usuario = {
        "id": siguiente_id(usuarios_col),
        "nombre": datos["nombre"],
        "apellido": datos["apellido"],
        "email": datos["email"].lower(),
        "password": cifrar_password(datos["password"]),
        "edad": datos["edad"],
        "rol": datos.get("rol", "cliente"),
    }
    usuarios_col.insert_one(dict(usuario))
    return usuario


def publico(usuario: dict) -> dict:
    """Quita la contraseña y el _id antes de enviar un usuario."""
    return {k: v for k, v in usuario.items() if k not in ("password", "_id")}


def todos() -> list[dict]:
    return list(coleccion.find({}, {"_id": 0}).sort("id", 1))


def nombre_repetido(nombre: str, excluir_id: int = 0) -> bool:
    patron = {"$regex": f"^{re.escape(nombre)}$", "$options": "i"}
    return coleccion.find_one({"nombre": patron, "id": {"$ne": excluir_id}}) is not None


def ahora() -> str:
    return datetime.now(timezone.utc).isoformat()


# ===================================================================
# 4. SEGURIDAD: ¿quién está haciendo el pedido?
# ===================================================================
# Angular envía en cada petición el encabezado:
#     Authorization: Bearer <token>
# Estas dos funciones son "dependencias": FastAPI las ejecuta antes
# de la ruta. Si algo falla, la ruta ni siquiera se ejecuta.
def usuario_actual(authorization: str | None = Header(default=None)) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Debes iniciar sesión.")
    token = authorization.removeprefix("Bearer ").strip()
    sesion = sesiones_col.find_one({"token": token})
    if sesion is None:
        raise HTTPException(status_code=401, detail="Sesión inválida o vencida.")
    usuario = usuarios_col.find_one({"id": sesion["usuario_id"]}, {"_id": 0})
    if usuario is None:
        raise HTTPException(status_code=401, detail="El usuario ya no existe.")
    return usuario


def solo_admin(usuario: dict = Depends(usuario_actual)) -> dict:
    if usuario["rol"] != "admin":
        raise HTTPException(status_code=403, detail="Solo el administrador puede hacer esto.")
    return usuario


# ===================================================================
# 5. ARRANQUE
# ===================================================================
@asynccontextmanager
async def ciclo_de_vida(app: FastAPI):
    try:
        cliente.admin.command("ping")
    except Exception as error:
        raise RuntimeError(
            "No se pudo conectar a MongoDB. Revisa MONGO_URL en backend/.env "
            "y que tu IP esté permitida en MongoDB Atlas (Network Access)."
        ) from error
    # Datos iniciales: solo si las colecciones están vacías.
    if coleccion.count_documents({}) == 0:
        coleccion.insert_many([dict(p) for p in PRODUCTOS_INICIALES])
    if usuarios_col.find_one({"rol": "admin"}) is None:
        crear_usuario(ADMIN_INICIAL)
    if usuarios_col.find_one({"email": CLIENTE_DEMO["email"]}) is None:
        crear_usuario(CLIENTE_DEMO)
    yield


app = FastAPI(title="API StockLab", lifespan=ciclo_de_vida)

# CORS: permite que Angular (localhost:4200) llame a esta API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200", "http://127.0.0.1:4200"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ===================================================================
# 6. RUTAS DE AUTENTICACIÓN
# ===================================================================
@app.post("/auth/registro", status_code=201)
def registro(datos: Registro):
    if usuarios_col.find_one({"email": datos.email.lower()}):
        raise HTTPException(status_code=409, detail="Ese correo ya está registrado.")
    # Todo el que se registra es CLIENTE. Solo un admin puede dar el rol admin.
    usuario = crear_usuario({**datos.model_dump(), "rol": "cliente"})
    return {"mensaje": "Cuenta creada. Ahora inicia sesión.", "usuario": publico(usuario)}


@app.post("/auth/login", response_model=RespuestaLogin)
def login(datos: Login):
    usuario = usuarios_col.find_one({"email": datos.email.lower()})
    if usuario is None or not verificar_password(datos.password, usuario["password"]):
        raise HTTPException(status_code=401, detail="Correo o contraseña incorrectos.")
    token = secrets.token_hex(32)   # texto aleatorio imposible de adivinar
    sesiones_col.insert_one({"token": token, "usuario_id": usuario["id"], "creada": ahora()})
    return {"token": token, "usuario": publico(usuario)}


@app.get("/auth/yo", response_model=Usuario)
def yo(usuario: dict = Depends(usuario_actual)):
    return publico(usuario)


@app.post("/auth/logout")
def logout(authorization: str | None = Header(default=None)):
    if authorization and authorization.startswith("Bearer "):
        sesiones_col.delete_one({"token": authorization.removeprefix("Bearer ").strip()})
    return {"mensaje": "Sesión cerrada."}


# ===================================================================
# 7. RUTAS DE PRODUCTOS
# ===================================================================
# IMPORTANTE: /buscar y /stock-bajo van ANTES de /{id}.
@app.get("/productos", response_model=RespuestaLista)
def listar():
    productos = todos()
    return {"total": len(productos), "productos": productos}


@app.get("/productos/buscar", response_model=RespuestaLista)
def buscar(nombre: str = ""):
    patron = {"$regex": re.escape(nombre.strip()), "$options": "i"}
    productos = list(coleccion.find({"nombre": patron}, {"_id": 0}).sort("id", 1))
    return {"total": len(productos), "productos": productos}


@app.get("/productos/stock-bajo", response_model=RespuestaLista)
def stock_bajo():
    productos = list(
        coleccion.find({"stock": {"$lt": LIMITE_STOCK_BAJO}}, {"_id": 0}).sort("id", 1)
    )
    return {"total": len(productos), "productos": productos}


@app.get("/productos/{id}", response_model=Producto)
def obtener(id: int):
    producto = coleccion.find_one({"id": id}, {"_id": 0})
    if producto is None:
        raise HTTPException(status_code=404, detail="El producto no existe.")
    return producto


@app.post("/productos", response_model=RespuestaOperacion, status_code=201)
def crear(datos: ProductoNuevo, _: dict = Depends(solo_admin)):
    if nombre_repetido(datos.nombre):
        raise HTTPException(status_code=409, detail="Ya existe un producto con ese nombre.")
    nuevo = {"id": siguiente_id(coleccion), **datos.model_dump()}
    coleccion.insert_one(dict(nuevo))
    return {"mensaje": "Producto creado.", "producto": nuevo}


@app.put("/productos/{id}", response_model=RespuestaOperacion)
def actualizar(id: int, datos: ProductoNuevo, _: dict = Depends(solo_admin)):
    if coleccion.find_one({"id": id}) is None:
        raise HTTPException(status_code=404, detail="El producto no existe.")
    if nombre_repetido(datos.nombre, excluir_id=id):
        raise HTTPException(status_code=409, detail="Ya existe un producto con ese nombre.")
    coleccion.update_one({"id": id}, {"$set": datos.model_dump()})
    return {"mensaje": "Producto actualizado.", "producto": {"id": id, **datos.model_dump()}}


@app.delete("/productos/{id}", response_model=RespuestaOperacion)
def eliminar(id: int, _: dict = Depends(solo_admin)):
    resultado = coleccion.delete_one({"id": id})
    if resultado.deleted_count == 0:
        raise HTTPException(status_code=404, detail="El producto no existe.")
    return {"mensaje": "Producto eliminado."}


@app.get("/inventario/valor", response_model=RespuestaValor)
def valor_inventario():
    total = sum(p["precio"] * p["stock"] for p in todos())
    return {"valor_total": round(total, 2)}


# ===================================================================
# 8. RUTAS DE PEDIDOS
# ===================================================================
@app.post("/pedidos", status_code=201)
def crear_pedido(datos: PedidoNuevo, usuario: dict = Depends(usuario_actual)):
    # Junta cantidades si el mismo producto viene repetido.
    cantidades: dict[int, int] = defaultdict(int)
    for item in datos.items:
        cantidades[item.producto_id] += item.cantidad

    # 1) Revisar que todos existan y que alcance el stock.
    items = []
    for producto_id, cantidad in cantidades.items():
        producto = coleccion.find_one({"id": producto_id}, {"_id": 0})
        if producto is None:
            raise HTTPException(status_code=404, detail=f"El producto {producto_id} no existe.")
        if producto["stock"] < cantidad:
            raise HTTPException(
                status_code=409,
                detail=f"No hay stock suficiente de {producto['nombre']} (quedan {producto['stock']}).",
            )
        items.append({
            "producto_id": producto_id,
            "nombre": producto["nombre"],
            "categoria": producto["categoria"],
            "precio": producto["precio"],
            "cantidad": cantidad,
            "subtotal": round(producto["precio"] * cantidad, 2),
        })

    # 2) Descontar el stock de cada producto ($inc con número negativo).
    for item in items:
        coleccion.update_one({"id": item["producto_id"]}, {"$inc": {"stock": -item["cantidad"]}})

    # 3) Guardar el pedido.
    pedido = {
        "id": siguiente_id(pedidos_col),
        "usuario_id": usuario["id"],
        "cliente": f"{usuario['nombre']} {usuario['apellido']}",
        "email": usuario["email"],
        "items": items,
        "total": round(sum(i["subtotal"] for i in items), 2),
        "estado": "pendiente",
        "fecha": ahora(),
    }
    pedidos_col.insert_one(dict(pedido))
    return {"mensaje": f"Pedido #{pedido['id']} registrado.", "pedido": pedido}


@app.get("/pedidos/mios")
def mis_pedidos(usuario: dict = Depends(usuario_actual)):
    pedidos = list(pedidos_col.find({"usuario_id": usuario["id"]}, {"_id": 0}).sort("id", -1))
    return {"total": len(pedidos), "pedidos": pedidos}


@app.get("/pedidos")
def todos_los_pedidos(_: dict = Depends(solo_admin)):
    pedidos = list(pedidos_col.find({}, {"_id": 0}).sort("id", -1))
    return {"total": len(pedidos), "pedidos": pedidos}


@app.put("/pedidos/{id}/estado")
def cambiar_estado(id: int, datos: CambioEstado, _: dict = Depends(solo_admin)):
    pedido = pedidos_col.find_one({"id": id})
    if pedido is None:
        raise HTTPException(status_code=404, detail="El pedido no existe.")
    # Si se cancela, el stock regresa al inventario (y al revés si se reactiva).
    if datos.estado == "cancelado" and pedido["estado"] != "cancelado":
        for item in pedido["items"]:
            coleccion.update_one({"id": item["producto_id"]}, {"$inc": {"stock": item["cantidad"]}})
    elif pedido["estado"] == "cancelado" and datos.estado != "cancelado":
        for item in pedido["items"]:
            coleccion.update_one({"id": item["producto_id"]}, {"$inc": {"stock": -item["cantidad"]}})
    pedidos_col.update_one({"id": id}, {"$set": {"estado": datos.estado}})
    return {"mensaje": f"Pedido #{id} ahora está {datos.estado}."}


# ===================================================================
# 9. RUTAS DE USUARIOS (solo admin)
# ===================================================================
@app.get("/usuarios")
def listar_usuarios(_: dict = Depends(solo_admin)):
    usuarios = [publico(u) for u in usuarios_col.find({}, {"_id": 0}).sort("id", 1)]
    for u in usuarios:
        u["pedidos"] = pedidos_col.count_documents({"usuario_id": u["id"]})
    return {"total": len(usuarios), "usuarios": usuarios}


@app.put("/usuarios/{id}/rol")
def cambiar_rol(id: int, datos: CambioRol, admin: dict = Depends(solo_admin)):
    if id == admin["id"]:
        raise HTTPException(status_code=400, detail="No puedes cambiar tu propio rol.")
    if usuarios_col.update_one({"id": id}, {"$set": {"rol": datos.rol}}).matched_count == 0:
        raise HTTPException(status_code=404, detail="El usuario no existe.")
    return {"mensaje": f"Rol cambiado a {datos.rol}."}


@app.delete("/usuarios/{id}")
def eliminar_usuario(id: int, admin: dict = Depends(solo_admin)):
    if id == admin["id"]:
        raise HTTPException(status_code=400, detail="No puedes eliminar tu propia cuenta.")
    if usuarios_col.delete_one({"id": id}).deleted_count == 0:
        raise HTTPException(status_code=404, detail="El usuario no existe.")
    sesiones_col.delete_many({"usuario_id": id})
    return {"mensaje": "Usuario eliminado."}


# ===================================================================
# 10. REPORTES (solo admin)
# ===================================================================
@app.get("/reportes")
def reportes(_: dict = Depends(solo_admin)):
    pedidos = list(pedidos_col.find({}, {"_id": 0}))
    validos = [p for p in pedidos if p["estado"] != "cancelado"]
    productos = todos()

    # Pedidos por estado
    por_estado = {estado: 0 for estado in ESTADOS_PEDIDO}
    for p in pedidos:
        por_estado[p["estado"]] += 1

    # Productos más vendidos y ventas por categoría
    vendidos: dict[str, dict] = {}
    por_categoria: dict[str, float] = defaultdict(float)
    for p in validos:
        for i in p["items"]:
            fila = vendidos.setdefault(i["nombre"], {"nombre": i["nombre"], "cantidad": 0, "total": 0.0})
            fila["cantidad"] += i["cantidad"]
            fila["total"] = round(fila["total"] + i["subtotal"], 2)
            por_categoria[i["categoria"]] += i["subtotal"]
    top = sorted(vendidos.values(), key=lambda f: f["cantidad"], reverse=True)[:5]

    # Ventas de los últimos 7 días
    # Se usa la hora local del computador (Ecuador), no la de Londres (UTC).
    hoy = datetime.now().astimezone().date()
    dias = {(hoy - timedelta(days=d)).isoformat(): 0.0 for d in range(6, -1, -1)}
    for p in validos:
        dia = datetime.fromisoformat(p["fecha"]).astimezone().date().isoformat()
        if dia in dias:
            dias[dia] += p["total"]

    return {
        "total_ventas": round(sum(p["total"] for p in validos), 2),
        "total_pedidos": len(pedidos),
        "ticket_promedio": round(sum(p["total"] for p in validos) / len(validos), 2) if validos else 0,
        "total_clientes": usuarios_col.count_documents({"rol": "cliente"}),
        "total_productos": len(productos),
        "valor_inventario": round(sum(p["precio"] * p["stock"] for p in productos), 2),
        "pedidos_por_estado": por_estado,
        "top_productos": top,
        "ventas_por_categoria": [
            {"categoria": c, "total": round(t, 2)}
            for c, t in sorted(por_categoria.items(), key=lambda x: x[1], reverse=True)
        ],
        "ventas_7_dias": [{"fecha": f, "total": round(t, 2)} for f, t in dias.items()],
        "stock_bajo": [p for p in productos if p["stock"] < LIMITE_STOCK_BAJO],
    }
