// =============================================
// Servicio Web de Autenticación (Registro/Login)
// + Gestión de Usuarios (Consultar / Agregar)
// + Gestión de Productos (Consulta / Agregar)
// Tecnologías: Node.js, Express, CORS, bcrypt
// Persistencia simple: archivos JSON
// * Propósito académico para GA7-220501096-AA5-EV01 *
// =============================================

import express from "express";
import cors from "cors";
import morgan from "morgan";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";

// === Config básica ===
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Prefijo para las rutas de la API
const API_PREFIX = "/api";

// === "Base de datos" en archivos JSON ===
const dataDir = path.join(__dirname, "data");
const usersFile = path.join(dataDir, "users.json");
const productsFile = path.join(dataDir, "products.json");

// Garantiza carpeta y archivos
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(usersFile)) fs.writeFileSync(usersFile, JSON.stringify([]));
if (!fs.existsSync(productsFile)) fs.writeFileSync(productsFile, JSON.stringify([]));

// Helpers para leer/escribir usuarios
function readUsers() {
  const raw = fs.readFileSync(usersFile, "utf-8");
  return JSON.parse(raw);
}
function writeUsers(users) {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
}

// Helpers para productos
function readProducts() {
  const raw = fs.readFileSync(productsFile, "utf-8");
  return JSON.parse(raw);
}
function writeProducts(products) {
  fs.writeFileSync(productsFile, JSON.stringify(products, null, 2));
}

// === Ruta de prueba (raíz del servidor) ===
app.get("/", (req, res) => {
  res.json({ message: "API de Bussinessoft funcionando 🚀" });
});

// === ENDPOINT: Registro de usuario ===
app.post(`${API_PREFIX}/register`, async (req, res) => {
  try {
    const { nombre, correo, telefono, direccion, ciudad, fechaNacimiento, clave } = req.body || {};

    if (!nombre || !correo || !telefono || !direccion || !ciudad || !fechaNacimiento || !clave) {
      return res.status(400).json({ error: "Complete todos los campos" });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      return res.status(400).json({ error: "Correo inválido" });
    }
    if (String(clave).length < 8) {
      return res.status(400).json({ error: "Contraseña mínimo 8 caracteres" });
    }

    const users = readUsers();
    const exists = users.some(u => u.correo.toLowerCase() === String(correo).toLowerCase());
    if (exists) {
      return res.status(400).json({ error: "Usuario ya registrado" });
    }

    const hash = await bcrypt.hash(String(clave), 10);
    const nuevo = {
      nombre,
      correo,
      telefono,
      direccion,
      ciudad,
      fechaNacimiento,
      clave: hash,
      creadoEn: new Date().toISOString()
    };

    users.push(nuevo);
    writeUsers(users);

    return res.status(201).json({ mensaje: "Registro exitoso" });
  } catch (error) {
    return res.status(500).json({ error: "Error en el servidor", detalle: error.message });
  }
});

// === ENDPOINT: Login de usuario ===
app.post(`${API_PREFIX}/login`, async (req, res) => {
  try {
    const { correo, clave } = req.body || {};
    if (!correo || !clave) {
      return res.status(400).json({ error: "Complete todos los campos" });
    }

    const users = readUsers();
    const usuario = users.find(u => u.correo.toLowerCase() === String(correo).toLowerCase());
    if (!usuario) {
      return res.status(401).json({ error: "Error en la autenticación" });
    }

    const ok = await bcrypt.compare(String(clave), usuario.clave);
    if (!ok) {
      return res.status(401).json({ error: "Error en la autenticación" });
    }

    return res.json({
      mensaje: "Autenticación satisfactoria",
      usuario: { nombre: usuario.nombre, correo: usuario.correo }
    });
  } catch (error) {
    return res.status(500).json({ error: "Error en el servidor", detalle: error.message });
  }
});

// === ENDPOINT: Consultar todos los usuarios ===
app.get(`${API_PREFIX}/usuarios`, (_req, res) => {
  const usuarios = readUsers();
  return res.json({ success: true, data: usuarios });
});

// === ENDPOINT: Agregar usuario rápido (solo nombre y correo) ===
app.post(`${API_PREFIX}/usuarios`, (req, res) => {
  const { nombre, correo } = req.body || {};
  if (!nombre || !correo) {
    return res.status(400).json({ error: "Nombre y correo son obligatorios" });
  }
  const users = readUsers();
  const nuevo = { id: users.length + 1, nombre, correo };
  users.push(nuevo);
  writeUsers(users);
  return res.json({ mensaje: "Usuario agregado", usuario: nuevo });
});

// === ENDPOINT: Consultar productos ===
app.get(`${API_PREFIX}/productos`, (_req, res) => {
  const productos = readProducts();
  return res.json({ success: true, data: productos });
});

// === ENDPOINT: Agregar producto ===
app.post(`${API_PREFIX}/productos`, (req, res) => {
  const { nombre, descripcion, precio, stock, categoria } = req.body || {};

  if (!nombre || !descripcion || !precio || !stock || !categoria) {
    return res.status(400).json({ error: "Todos los campos son obligatorios" });
  }

  const productos = readProducts();
  const nuevo = {
    id: productos.length ? productos[productos.length - 1].id + 1 : 1,
    nombre,
    descripcion,
    precio,
    stock,
    categoria,
    creadoEn: new Date().toISOString()
  };

  productos.push(nuevo);
  writeProducts(productos);

  return res.json({ mensaje: "Producto agregado con éxito", producto: nuevo });
});

// === ENDPOINT: Salud del servicio ===
app.get(`${API_PREFIX}/salud`, (_req, res) => res.json({ ok: true }));

// === Inicio del servidor ===
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}${API_PREFIX}`);
});
