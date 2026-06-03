# 📚 TCC - Sistema de Gestión Académica

Sistema completo de gestión académica con frontend HTML/CSS/JS (Bootstrap), backend Node.js/Express y base de datos Supabase. Ideal para gestionar estudiantes, profesores, asignaturas y calificaciones con roles de usuario.

---

## ✅ Funcionalidades Principales

- 🔐 **Autenticación y Autorización**: Roles de Administrador, Profesor y Estudiante
- 👨‍🎓 **Gestión de Estudiantes**: Crear, editar y eliminar estudiantes (con usuario automático)
- 👨‍🏫 **Gestión de Profesores**: Crear, editar y eliminar profesores (con usuario automático)
- 📖 **Gestión de Asignaturas**: Administrar las materias del plan de estudios
- 📝 **Gestión de Calificaciones**: Asignar y editar notas (escala 0-10)
- 📊 **Dashboard**: Resumen de la información para Administradores
- 🎨 **Diseño Responsive**: Funciona en escritorio y dispositivos móviles
- 📚 **API Documentada**: Swagger UI para probar endpoints

---

## 🚀 Paso a Paso para Instalar y Ejecutar

### 📋 Prerrequisitos
Antes de comenzar, asegúrate de tener instalado:
1. **Node.js**: Versión 16 o superior (descarga desde [nodejs.org](https://nodejs.org))
2. **Navegador Web**: Chrome, Firefox, Edge o similar
3. **Cuenta en Supabase**: (gratuita, [supabase.com](https://supabase.com))

---

### 1. 📥 Obtener el Proyecto

#### Opción A: Si recibiste una carpeta comprimida
1. Descomprime la carpeta del proyecto en tu computadora
2. Abre la carpeta `Proyecto Final` (esta es la carpeta principal)

#### Opción B: Si usas GitHub (para compartir)
1. Crea un repositorio en GitHub y sube todo el contenido de la carpeta `Proyecto Final`
2. Compártelo con quienes quieras (puedes hacer el repositorio público o privado)

---

### 2. 🌐 Configurar Supabase (Base de Datos)

1. **Crea un proyecto en Supabase**:
   - Ve a [supabase.com](https://supabase.com) y haz clic en "Start your project"
   - Inicia sesión con tu cuenta de GitHub o correo electrónico
   - Haz clic en **New Project**:
     - **Name**: `tcc-gestion-academica` (o el que prefieras)
     - **Database Password**: Elige una contraseña segura y **GUÁRDALA BIEN**
     - **Region**: Selecciona la más cercana a tu ubicación
   - Espera 2-3 minutos mientras Supabase configura tu proyecto

2. **Crea las tablas en la base de datos**:
   - En el panel de Supabase, haz clic en **SQL Editor** (icono 📝 en el menú izquierdo)
   - Haz clic en **New query**
   - Abre el archivo `backend/supabase_schema.sql` de tu proyecto, copia TODO su contenido
   - Pégalo en el editor SQL de Supabase y haz clic en **Run** (▶️)
   - Verás un mensaje: "Success. No rows returned" (¡eso significa que las tablas se crearon!)

3. **Obtén tus credenciales de Supabase**:
   - En el panel de Supabase, ve a **Project Settings** (⚙️) → **API**
   - Copia estos dos valores:
     1. **URL**: Se ve así: `https://abcdefghijklmnopqrst.supabase.co`
     2. **service_role secret**: Una clave larga (¡NO compartas esta clave públicamente!)

---

### 3. ⚙️ Configurar el Backend

1. Abre la carpeta `Proyecto Final/backend`
2. **Crea el archivo `.env`**:
   - Copia el archivo `.env.example` y renombra la copia a `.env`
   - Abre el nuevo archivo `.env` con un editor de texto (como Notepad, VS Code, etc.)
   - Reemplaza los valores con tus credenciales:
   ```env
   PORT=3000
   JWT_SECRET=mi_clave_secreta_super_segura_123! # Puedes poner cualquier cosa
   SUPABASE_URL=https://tu-proyecto.supabase.co # La URL que copiaste
   SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key_aqui # La clave que copiaste
   ```

---

### 4. 📦 Instalar Dependencias y Ejecutar

1. **Abre una terminal**:
   - En Windows: Abre PowerShell o CMD
   - En macOS/Linux: Abre Terminal
   - Navega a la carpeta `Proyecto Final/backend` (usa el comando `cd`):
     ```bash
     cd "c:\Ruta\A\Tu\Proyecto\Proyecto Final\backend"
     ```

2. **Instala las dependencias**:
   ```bash
   npm install
   ```
   - Espera a que termine de instalar todo

3. **Crea el usuario administrador**:
   ```bash
   node seed_admin.js
   ```
   - Esto creará el usuario predeterminado:
     - **Usuario**: `admin1`
     - **Contraseña**: `admin123`

4. **Inicia el servidor**:
   ```bash
   npm run dev
   ```
   - Si todo sale bien, verás este mensaje:
   ```
   ============================================================
   🚀 Servidor de Sistema Académico
   ============================================================
   📡 Servidor corriendo en: http://localhost:3000
   📚 Documentación: http://localhost:3000/docs
   🔧 Entorno: development
   🌐 Supabase URL: https://tu-proyecto.supabase.co
   ============================================================
   ```
   - **IMPORTANTE**: No cierres esta terminal mientras uses el sistema!

---

### 5. 🌍 Abrir el Frontend

1. Ve a la carpeta `Proyecto Final/frontend`
2. Doble-click en el archivo `index.html` para abrirlo en tu navegador
3. ¡Listo! Inicia sesión con:
   - **Usuario**: `admin1`
   - **Contraseña**: `admin123`

---

## 📖 Cómo Usar el Sistema

### 🔑 Roles y Permisos

| Rol             | ¿Qué puede hacer?                                                                 | Credenciales de Acceso                                  |
|-----------------|-----------------------------------------------------------------------------------|----------------------------------------------------------|
| **Administrador** | Todo: CRUD de estudiantes, profesores, asignaturas y calificaciones               | Usuario: `admin1`, Contraseña: `admin123`               |
| **Profesor**      | Ver todo, crear y editar calificaciones                                           | Usuario = Nombres del profesor, Contraseña = Documento   |
| **Estudiante**    | Ver profesores, asignaturas y solo sus propias calificaciones                     | Usuario = Nombres del estudiante, Contraseña = Documento |

### 💡 Ejemplo de Uso
1. **Como Administrador**: Crea un estudiante (ej: "Juan Pérez", documento: "123456")
2. **Como Estudiante**: Inicia sesión con usuario = "Juan" y contraseña = "123456"
3. **Como Profesor**: Asigna una calificación a Juan en una asignatura

---

## 📚 Documentación de la API

Con el backend corriendo, abre en tu navegador: `http://localhost:3000/docs`
- Aquí encontrarás todos los endpoints documentados y podrás probarlos directamente!

---

## 📁 Estructura del Proyecto

```
Proyecto Final/
├── backend/                  # Todo el código del servidor
│   ├── src/
│   │   ├── db/               # Conexión a Supabase
│   │   ├── middlewares/      # Autenticación y manejo de errores
│   │   ├── routes/           # Rutas de la API
│   │   ├── utils/            # Funciones útiles
│   │   └── index.js          # Servidor principal
│   ├── package.json          # Dependencies del backend
│   ├── .env.example          # Ejemplo de variables de entorno
│   ├── supabase_schema.sql   # Script para crear tablas
│   └── seed_admin.js         # Crea el usuario admin
├── frontend/                 # Todo el código del cliente
│   ├── index.html            # Página principal
│   ├── styles.css            # Estilos
│   └── app.js                # Lógica del frontend
├── README.md                 # ¡Este archivo!
└── ARQUITECTURA.md           # Diagrama de la arquitectura
```

---

## 🤝 Cómo Compartir el Proyecto

### Opción 1: Compartir una carpeta comprimida
1. Comprime toda la carpeta `Proyecto Final` en un archivo ZIP
2. Compártelo por correo, Google Drive, WeTransfer, etc.
3. La persona que lo reciba solo necesita seguir las instrucciones del README!

### Opción 2: Usar GitHub (Recomendado)
1. Crea un repositorio en [GitHub](https://github.com)
2. Sube todo el contenido de la carpeta `Proyecto Final` al repositorio
3. Comparte el enlace del repositorio con quien quieras
4. Las personas podrán clonar o descargar el proyecto fácilmente

**IMPORTANTE**: No subas el archivo `.env` al repositorio (ya está en `.gitignore`), para que tus credenciales de Supabase se mantengan seguras!

---

## 🛠️ Tecnologías Utilizadas

| Categoría       | Tecnologías                                                                 |
|-----------------|-----------------------------------------------------------------------------|
| **Backend**     | Node.js, Express.js, Supabase SDK, JWT, bcryptjs, Zod, Swagger UI          |
| **Frontend**    | HTML5, CSS3, JavaScript Vanilla, Bootstrap 5, Font Awesome                 |
| **Base de Datos** | Supabase (PostgreSQL como servicio)                                         |

---

## 🚨 Notas Importantes de Seguridad

1. **No compartas tus credenciales**: Tu `SUPABASE_SERVICE_ROLE_KEY` y `JWT_SECRET` son secretas
2. **Cambia el usuario admin**: Después de probar el sistema, crea un nuevo usuario administrador y borra `admin1` (o cambia su contraseña en la tabla `usuarios` de Supabase)
3. **Respaldo**: La carpeta `BackUp/` contiene el proyecto original por si necesitas consultarlo

---

¡Éxito con tu proyecto! 🎓🎉
