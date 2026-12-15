"""API del inventario: FastAPI + MongoDB."""
import os
import re
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from dotenv import load_dotenv
from pymongo import MongoClient

# Lee el archivo backend/.env (ahí está la dirección de MongoDB Atlas).
# Ese archivo NO se sube a GitHub porque tiene la contraseña.
load_dotenv()

# Dirección de MongoDB: viene de MONGO_URL en el archivo .env.
# Si no existe, se usa un MongoDB local.
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")

cliente = MongoClient(MONGO_URL, serverSelectionTimeoutMS=10000)
coleccion = cliente["inventario_p1"]["productos"]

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


# ---------- Modelos ----------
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


class RespuestaBusqueda(RespuestaLista):
    pass


class RespuestaStockBajo(RespuestaLista):
    pass


class RespuestaValor(BaseModel):
    valor_total: float


class RespuestaOperacion(BaseModel):
    mensaje: str
    producto: Producto | None = None


# ---------- Arranque ----------
@asynccontextmanager
async def ciclo_de_vida(app: FastAPI):
    try:
        cliente.admin.command("ping")
    except Exception as error:
        raise RuntimeError(
            "No se pudo conectar a MongoDB. Revisa MONGO_URL en backend/.env "
            "y que tu IP esté permitida en MongoDB Atlas (Network Access)."
        ) from error
    if coleccion.count_documents({}) == 0:
        coleccion.insert_many([dict(p) for p in PRODUCTOS_INICIALES])
    yield


app = FastAPI(title="API Inventario P1", lifespan=ciclo_de_vida)

# CORS: permite que Angular (localhost:4200) llame a esta API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200", "http://127.0.0.1:4200"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------- Funciones de ayuda ----------
def todos() -> list[dict]:
    return list(coleccion.find({}, {"_id": 0}).sort("id", 1))


def siguiente_id() -> int:
    ultimo = coleccion.find_one(sort=[("id", -1)])
    return ultimo["id"] + 1 if ultimo else 1


def nombre_repetido(nombre: str, excluir_id: int = 0) -> bool:
    patron = {"$regex": f"^{re.escape(nombre)}$", "$options": "i"}
    return coleccion.find_one({"nombre": patron, "id": {"$ne": excluir_id}}) is not None


# ---------- Rutas ----------
# /buscar y /stock-bajo van ANTES de /{id}.
@app.get("/productos", response_model=RespuestaLista)
def listar():
    productos = todos()
    return {"total": len(productos), "productos": productos}


@app.get("/productos/buscar", response_model=RespuestaBusqueda)
def buscar(nombre: str = ""):
    patron = {"$regex": re.escape(nombre.strip()), "$options": "i"}
    productos = list(coleccion.find({"nombre": patron}, {"_id": 0}).sort("id", 1))
    return {"total": len(productos), "productos": productos}


@app.get("/productos/stock-bajo", response_model=RespuestaStockBajo)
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
def crear(datos: ProductoNuevo):
    if nombre_repetido(datos.nombre):
        raise HTTPException(status_code=409, detail="Ya existe un producto con ese nombre.")
    nuevo = {"id": siguiente_id(), **datos.model_dump()}
    coleccion.insert_one(dict(nuevo))
    return {"mensaje": "Producto creado.", "producto": nuevo}


@app.put("/productos/{id}", response_model=RespuestaOperacion)
def actualizar(id: int, datos: ProductoNuevo):
    if coleccion.find_one({"id": id}) is None:
        raise HTTPException(status_code=404, detail="El producto no existe.")
    if nombre_repetido(datos.nombre, excluir_id=id):
        raise HTTPException(status_code=409, detail="Ya existe un producto con ese nombre.")
    coleccion.update_one({"id": id}, {"$set": datos.model_dump()})
    return {"mensaje": "Producto actualizado.", "producto": {"id": id, **datos.model_dump()}}


@app.delete("/productos/{id}", response_model=RespuestaOperacion)
def eliminar(id: int):
    resultado = coleccion.delete_one({"id": id})
    if resultado.deleted_count == 0:
        raise HTTPException(status_code=404, detail="El producto no existe.")
    return {"mensaje": "Producto eliminado."}


@app.get("/inventario/valor", response_model=RespuestaValor)
def valor_inventario():
    total = sum(p["precio"] * p["stock"] for p in todos())
    return {"valor_total": round(total, 2)}