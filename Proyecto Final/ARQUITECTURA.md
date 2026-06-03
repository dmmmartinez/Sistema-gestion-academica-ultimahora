# Diagrama de Arquitectura - Sistema de Gestión Académica

## Resumen
Este documento describe la arquitectura del sistema de gestión académica, el cual sigue un patrón de diseño de **3 capas**: Frontend, Backend (API) y Base de Datos.

---

## 1. Diagrama General de Arquitectura

```
┌─────────────────────────────────────────────────────────────────────┐
│                        Cliente (Navegador Web)                       │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │                     Frontend (HTML/CSS/JS)                      │ │
│  │  ┌───────────────────────────────────────────────────────────┐  │ │
│  │  │  • Página de Login (Autenticación)                       │  │ │
│  │  │  • Gestión de Estudiantes (CRUD)                         │  │ │
│  │  │  • Gestión de Profesores (CRUD)                          │  │ │
│  │  │  • Gestión de Asignaturas (CRUD)                         │  │ │
│  │  │  • Gestión de Calificaciones (CRUD)                      │  │ │
│  │  └───────────────────────────────────────────────────────────┘  │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                            │                                         │
│                            │ HTTP/HTTPS + Fetch API                  │
│                            ▼                                         │
├─────────────────────────────────────────────────────────────────────┤
│                      Servidor Backend (Node.js + Express)            │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │  • Middleware de Autenticación (JWT)                            │ │
│  │  • Middleware de Manejo de Errores                               │ │
│  │  • Rutas: /api/auth, /api/estudiantes, /api/profesores, etc.    │ │
│  │  • Validación de Datos (Zod)                                     │ │
│  │  • Documentación API (Swagger)                                   │ │
│  └─────────────────────────────────────────────────────────────────┘ │
│                            │                                         │
│                            │ Supabase JavaScript SDK                 │
│                            ▼                                         │
├─────────────────────────────────────────────────────────────────────┤
│                   Base de Datos (Supabase PostgreSQL)                │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │  Tablas:                                                         │ │
│  │  • usuarios (id, username, password_hash, role, created_at)      │ │
│  │  • estudiantes (id, nombres, apellidos, documento, correo, ...) │ │
│  │  • profesores (id, nombres, apellidos, documento, correo, ...)  │ │
│  │  • asignaturas (id, nombre, creditos, created_at)               │ │
│  │  • calificaciones (id, estudiante_id, profesor_id, ...)          │ │
│  └─────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 2. Descripción de las Capas

### Capa 1: Frontend (Cliente)
- **Tecnologías**: HTML5, CSS3, JavaScript (Vanilla), Bootstrap 5, Font Awesome
- **Responsabilidades**:
  - Proporcionar una interfaz de usuario intuitiva y responsive
  - Mostrar formularios de autenticación y CRUD
  - Consumir la API REST del backend usando `fetch()`
  - Almacenar el token JWT en `localStorage`
  - Mostrar notificaciones (Toast) al usuario

### Capa 2: Backend (API REST)
- **Tecnologías**: Node.js, Express.js, Supabase SDK, JWT, Zod, Swagger UI
- **Responsabilidades**:
  - Proporcionar endpoints RESTful para todas las operaciones
  - Autenticar usuarios mediante JWT
  - Autorizar operaciones según el rol del usuario
  - Validar datos de entrada
  - Manejar errores de forma consistente
  - Documentar la API con Swagger

### Capa 3: Base de Datos
- **Tecnologías**: Supabase (PostgreSQL)
- **Responsabilidades**:
  - Almacenar datos de forma persistente
  - Mantener la integridad referencial entre tablas
  - Proporcionar acceso seguro mediante RLS (Row Level Security)

---

## 3. Flujo de Autenticación

1. El usuario ingresa sus credenciales en el formulario de login
2. El frontend envía una solicitud `POST /api/auth/login` con username y password
3. El backend busca el usuario en la tabla `usuarios`
4. El backend compara la contraseña ingresada con el hash almacenado usando bcrypt
5. Si las credenciales son correctas, el backend genera un token JWT y lo devuelve
6. El frontend almacena el token y el rol del usuario en `localStorage`
7. En solicitudes posteriores, el frontend envía el token en el encabezado `Authorization: Bearer <token>`
8. El middleware `requireAuth` valida el token y extrae la información del usuario

---

## 4. Roles y Permisos

| Rol             | Permisos                                                          |
|-----------------|-------------------------------------------------------------------|
| Administrador   | CRUD completo en todas las tablas (estudiantes, profesores, etc.) |
| Profesor        | Ver todo, crear/editar calificaciones                            |
| Estudiante      | Ver todo (solo lectura)                                           |
