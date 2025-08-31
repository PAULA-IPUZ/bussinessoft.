# BussinessSoft - Servicio Web de Autenticación

Proyecto académico para GA7-220501096-AA5-EV01 - Diseño y desarrollo de servicios web.  
Implementa un servicio web en Node.js + Express que permite registro e inicio de sesión de usuarios.  

------------------------------------------------------------
 Tecnologías usadas
- Node.js
- Express
- CORS
- Morgan
- BcryptJS (encriptación de contraseñas)
- JSON como almacenamiento (persistencia simple)

------------------------------------------------------------
Estructura del proyecto
bussinessoft-webservice/
├── backend/
│   ├── index.js          # Servidor y rutas
│   ├── package.json      # Dependencias
│   ├── data/users.json   # Almacenamiento de usuarios
│   └── .gitignore
└── frontend/
    └── index.html        # Interfaz de login/registro

------------------------------------------------------------

Instalación y ejecución

1. Clonar el repositorio
   git clone https://github.com/TU-USUARIO/bussinessoft-webservice.git
   cd bussinessoft-webservice/backend

2. Instalar dependencias
   npm install

3. Ejecutar servidor
   node index.js

Servidor disponible en: http://localhost:3000/api

------------------------------------------------------------

Endpoints disponibles

Registro de usuario
POST /api/registro

Body JSON ejemplo:
{
  "correo": "juan@example.com",
  "clave": "12345678",
  "nombre": "Juan Pérez",
  "telefono": "3001234567",
  "direccion": "Calle 123",
  "ciudad": "Bogotá",
  "fechaNacimiento": "1990-05-10"
}

Respuesta exitosa:
{ "mensaje": "Usuario registrado correctamente" }

Respuesta error:
{ "error": "El correo ya está registrado" }

------------------------------------------------------------

Inicio de sesión
POST /api/login

Body JSON ejemplo:
{
  "correo": "juan@example.com",
  "clave": "12345678"
}

Respuesta exitosa:
{ "mensaje": "Autenticación satisfactoria" }

Respuesta error:
{ "error": "Usuario no encontrado" }
o
{ "error": "Contraseña incorrecta" }

------------------------------------------------------------

Frontend
En la carpeta frontend/ hay un archivo index.html que permite:
- Registro de nuevos usuarios  
- Inicio de sesión con validaciones en el navegador  

El frontend se conecta con el backend vía fetch a http://localhost:3000/api
