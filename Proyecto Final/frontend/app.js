const API_URL = 'http://localhost:3000/api';
let token = localStorage.getItem('token');
let currentUser = null;

const mainModal = new bootstrap.Modal('#mainModal');

// ==========================================
// INICIALIZACIÓN
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    if (token) {
        initApp();
    } else {
        showLogin();
    }

    // Eventos de login
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);

    // Eventos de navegación
    document.querySelectorAll('[data-tab]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            setActiveTab(e.target.closest('button').dataset.tab);
        });
    });

    // Eventos de botones de agregar
    document.getElementById('btnAddEstudiante')?.addEventListener('click', () => openModal('estudiante'));
    document.getElementById('btnAddProfesor')?.addEventListener('click', () => openModal('profesor'));
    document.getElementById('btnAddAsignatura')?.addEventListener('click', () => openModal('asignatura'));
    document.getElementById('btnAddCalificacion')?.addEventListener('click', () => openModal('calificacion'));
});

// ==========================================
// AUTENTICACIÓN
// ==========================================
async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    const loginBtn = document.getElementById('loginBtn');
    const loginBtnText = document.getElementById('loginBtnText');
    const loginBtnLoader = document.getElementById('loginBtnLoader');
    const loginError = document.getElementById('loginError');

    loginBtn.disabled = true;
    loginBtnText.classList.add('d-none');
    loginBtnLoader.classList.remove('d-none');
    loginError.classList.add('d-none');

    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        if (!res.ok) throw new Error('Credenciales inválidas');
        
        const data = await res.json();
        token = data.token;
        currentUser = data;
        localStorage.setItem('token', token);
        
        setTimeout(() => {
            initApp();
        }, 800);
    } catch (err) {
        loginError.textContent = err.message;
        loginError.classList.remove('d-none');
        loginBtn.disabled = false;
        loginBtnText.classList.remove('d-none');
        loginBtnLoader.classList.add('d-none');
    }
}

function handleLogout() {
    token = null;
    currentUser = null;
    localStorage.removeItem('token');
    showLogin();
}

function showLogin() {
    document.getElementById('loginPage').classList.remove('d-none');
    document.getElementById('dashboardPage').classList.add('d-none');
}

async function initApp() {
    try {
        currentUser = parseJwt(token);
    } catch (e) {
        handleLogout();
        return;
    }

    document.getElementById('loginPage').classList.add('d-none');
    document.getElementById('dashboardPage').classList.remove('d-none');
    document.getElementById('userName').textContent = currentUser.username;
    document.getElementById('userRole').textContent = translateRole(currentUser.role);

    // Ocultar tabs según rol
    const isAdmin = currentUser.role === 'Administrador';
    document.getElementById('navEstudiantes').style.display = (isAdmin || currentUser.role === 'Profesor') ? 'block' : 'none';
    document.getElementById('navProfesores').style.display = isAdmin ? 'block' : 'none';
    document.getElementById('navAsignaturas').style.display = isAdmin ? 'block' : 'none';
    
    // Ocultar botones de agregar según rol
    document.getElementById('btnAddEstudiante').style.display = isAdmin ? 'inline-block' : 'none';
    document.getElementById('btnAddProfesor').style.display = isAdmin ? 'inline-block' : 'none';
    document.getElementById('btnAddAsignatura').style.display = isAdmin ? 'inline-block' : 'none';
    document.getElementById('btnAddCalificacion').style.display = (isAdmin || currentUser.role === 'Profesor') ? 'inline-block' : 'none';

    setActiveTab('inicio');
    loadStats();
}

// ==========================================
// UTILIDADES
// ==========================================
function parseJwt(token) {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
}

function translateRole(role) {
    const roles = { 'Administrador': 'Admin', 'Profesor': 'Profesor', 'Estudiante': 'Estudiante' };
    return roles[role] || role;
}

function getNotaClass(nota) {
    if (nota < 3) return 'bg-danger';
    if (nota < 7) return 'bg-warning';
    return 'bg-success';
}

// ==========================================
// NAVEGACIÓN DE TABS
// ==========================================
function setActiveTab(tabId) {
    document.querySelectorAll('[data-tab]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabId);
    });

    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.toggle('d-none', content.id !== `tab-${tabId}`);
        content.classList.toggle('active', content.id === `tab-${tabId}`);
        if (content.id === `tab-${tabId}`) {
            content.classList.add('fade-in');
        }
    });

    switch (tabId) {
        case 'inicio': loadStats(); break;
        case 'estudiantes': loadEstudiantes(); break;
        case 'profesores': loadProfesores(); break;
        case 'asignaturas': loadAsignaturas(); break;
        case 'calificaciones': loadCalificaciones(); break;
    }
}

// ==========================================
// CARGA DE DATOS
// ==========================================
async function loadStats() {
    try {
        const [est, prof, asig, calif] = await Promise.all([
            fetch(`${API_URL}/estudiantes`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
            fetch(`${API_URL}/profesores`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
            fetch(`${API_URL}/asignaturas`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
            fetch(`${API_URL}/calificaciones`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json())
        ]);

        document.getElementById('countEstudiantes').textContent = est.length;
        document.getElementById('countProfesores').textContent = prof.length;
        document.getElementById('countAsignaturas').textContent = asig.length;
        document.getElementById('countCalificaciones').textContent = calif.length;
    } catch (err) {
        console.error(err);
    }
}

async function loadEstudiantes() {
    const tbody = document.getElementById('tbodyEstudiantes');
    try {
        const data = await fetch(`${API_URL}/estudiantes`, {
            headers: { Authorization: `Bearer ${token}` }
        }).then(r => r.json());

        tbody.innerHTML = data.map((e, i) => `
            <tr>
                <td>${i + 1}</td>
                <td>${e.nombres}</td>
                <td>${e.apellidos}</td>
                <td>${e.documento}</td>
                <td>${e.correo || '-'}</td>
                <td>
                    ${currentUser.role === 'Administrador' ? `
                        <button class="btn btn-sm btn-outline-primary me-1" onclick="openModal('estudiante', ${e.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteEntity('estudiante', ${e.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    ` : ''}
                </td>
            </tr>
        `).join('');
    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">Error al cargar</td></tr>';
    }
}

async function loadProfesores() {
    const tbody = document.getElementById('tbodyProfesores');
    try {
        const data = await fetch(`${API_URL}/profesores`, {
            headers: { Authorization: `Bearer ${token}` }
        }).then(r => r.json());

        tbody.innerHTML = data.map((p, i) => `
            <tr>
                <td>${i + 1}</td>
                <td>${p.nombres}</td>
                <td>${p.apellidos}</td>
                <td>${p.documento}</td>
                <td>${p.correo || '-'}</td>
                <td>
                    ${currentUser.role === 'Administrador' ? `
                        <button class="btn btn-sm btn-outline-primary me-1" onclick="openModal('profesor', ${p.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteEntity('profesor', ${p.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    ` : ''}
                </td>
            </tr>
        `).join('');
    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">Error al cargar</td></tr>';
    }
}

async function loadAsignaturas() {
    const tbody = document.getElementById('tbodyAsignaturas');
    try {
        const data = await fetch(`${API_URL}/asignaturas`, {
            headers: { Authorization: `Bearer ${token}` }
        }).then(r => r.json());

        tbody.innerHTML = data.map((a, i) => `
            <tr>
                <td>${i + 1}</td>
                <td>${a.nombre}</td>
                <td>${a.descripcion || '-'}</td>
                <td>${a.creditos || '-'}</td>
                <td>
                    ${currentUser.role === 'Administrador' ? `
                        <button class="btn btn-sm btn-outline-primary me-1" onclick="openModal('asignatura', ${a.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteEntity('asignatura', ${a.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    ` : ''}
                </td>
            </tr>
        `).join('');
    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">Error al cargar</td></tr>';
    }
}

async function loadCalificaciones() {
    const tableContainer = document.getElementById('calificacionesTableContainer');
    const estudianteContainer = document.getElementById('estudianteCalificacionesContainer');

    if (currentUser.role === 'Estudiante') {
        tableContainer.classList.add('d-none');
        estudianteContainer.classList.remove('d-none');
        loadEstudianteCalificaciones();
    } else {
        tableContainer.classList.remove('d-none');
        estudianteContainer.classList.add('d-none');
        loadAllCalificaciones();
    }
}

async function loadAllCalificaciones() {
    const tbody = document.getElementById('tbodyCalificaciones');
    try {
        const data = await fetch(`${API_URL}/calificaciones`, {
            headers: { Authorization: `Bearer ${token}` }
        }).then(r => r.json());

        tbody.innerHTML = data.map((c, i) => `
            <tr>
                <td>${i + 1}</td>
                <td>${c.estudiante_nombres}</td>
                <td>${c.profesor_nombres}</td>
                <td>${c.asignatura_nombre}</td>
                <td><span class="badge nota-badge rounded-pill ${getNotaClass(c.nota)}">${c.nota.toFixed(1)}</span></td>
                <td>${c.observacion || '-'}</td>
                <td>
                    ${(currentUser.role === 'Administrador' || currentUser.role === 'Profesor') ? `
                        <button class="btn btn-sm btn-outline-primary me-1" onclick="openModal('calificacion', ${c.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                    ` : ''}
                    ${currentUser.role === 'Administrador' ? `
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteEntity('calificacion', ${c.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    ` : ''}
                </td>
            </tr>
        `).join('');
    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">Error al cargar</td></tr>';
    }
}

async function loadEstudianteCalificaciones() {
    const container = document.getElementById('estudianteCalificacionesContainer');
    try {
        const data = await fetch(`${API_URL}/calificaciones/me`, {
            headers: { Authorization: `Bearer ${token}` }
        }).then(r => r.json());

        container.innerHTML = `
            <div class="row g-4">
                ${data.map(c => `
                    <div class="col-md-4">
                        <div class="card border-0 shadow-sm rounded-4 stat-card">
                            <div class="card-body p-4">
                                <h5 class="fw-bold text-dark mb-2">${c.asignatura_nombre}</h5>
                                <div class="d-flex justify-content-between align-items-center">
                                    <div>
                                        <p class="text-muted small mb-0">Nota</p>
                                        <h3 class="fw-bold display-4 mb-0">
                                            ${c.nota !== null ? `<span class="${getNotaClass(c.nota)} text-white px-3 py-1 rounded-3">${c.nota.toFixed(1)}</span>` : '<span class="text-muted">Sin calificar</span>'}
                                        </h3>
                                    </div>
                                    <div class="text-end">
                                        ${c.profesor_nombres ? `
                                            <p class="text-muted small mb-0">Profesor</p>
                                            <p class="fw-semibold mb-0">${c.profesor_nombres}</p>
                                        ` : ''}
                                    </div>
                                </div>
                                ${c.observacion ? `<p class="text-muted mt-3 small"><i class="fas fa-comment me-2"></i>${c.observacion}</p>` : ''}
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    } catch (err) {
        container.innerHTML = '<p class="text-center text-muted">Error al cargar calificaciones</p>';
    }
}

// ==========================================
// MODALES
// ==========================================
async function openModal(type, id = null) {
    let title, html;
    const isEdit = id !== null;

    const config = {
        estudiante: {
            title: isEdit ? 'Editar Estudiante' : 'Nuevo Estudiante',
            form: (data) => `
                <div class="mb-3">
                    <label class="form-label">Nombres</label>
                    <input type="text" id="m_nombres" class="form-control" value="${data?.nombres || ''}" required>
                    <div class="form-text text-muted">
                        <i class="fas fa-info-circle me-1"></i> Este será el usuario de inicio de sesión
                    </div>
                </div>
                <div class="mb-3">
                    <label class="form-label">Apellidos</label>
                    <input type="text" id="m_apellidos" class="form-control" value="${data?.apellidos || ''}" required>
                </div>
                <div class="mb-3">
                    <label class="form-label">Documento</label>
                    <input type="text" id="m_documento" class="form-control" value="${data?.documento || ''}" required>
                    <div class="form-text text-muted">
                        <i class="fas fa-key me-1"></i> Este será la contraseña de inicio de sesión
                    </div>
                </div>
                <div class="mb-4">
                    <label class="form-label">Correo</label>
                    <input type="email" id="m_correo" class="form-control" value="${data?.correo || ''}" placeholder="ejemplo@correo.com">
                </div>
                <button class="btn btn-primary btn-3d w-100" onclick="saveEntity('estudiante', ${id})">
                    <i class="fas fa-save me-2"></i>${isEdit ? 'Guardar Cambios' : 'Crear'}
                </button>
            `
        },
        profesor: {
            title: isEdit ? 'Editar Profesor' : 'Nuevo Profesor',
            form: (data) => `
                <div class="mb-3">
                    <label class="form-label">Nombres</label>
                    <input type="text" id="m_nombres" class="form-control" value="${data?.nombres || ''}" required>
                    <div class="form-text text-muted">
                        <i class="fas fa-info-circle me-1"></i> Este será el usuario de inicio de sesión
                    </div>
                </div>
                <div class="mb-3">
                    <label class="form-label">Apellidos</label>
                    <input type="text" id="m_apellidos" class="form-control" value="${data?.apellidos || ''}" required>
                </div>
                <div class="mb-3">
                    <label class="form-label">Documento</label>
                    <input type="text" id="m_documento" class="form-control" value="${data?.documento || ''}" required>
                    <div class="form-text text-muted">
                        <i class="fas fa-key me-1"></i> Este será la contraseña de inicio de sesión
                    </div>
                </div>
                <div class="mb-4">
                    <label class="form-label">Correo</label>
                    <input type="email" id="m_correo" class="form-control" value="${data?.correo || ''}" placeholder="ejemplo@correo.com">
                </div>
                <button class="btn btn-primary btn-3d w-100" onclick="saveEntity('profesor', ${id})">
                    <i class="fas fa-save me-2"></i>${isEdit ? 'Guardar Cambios' : 'Crear'}
                </button>
            `
        },
        asignatura: {
            title: isEdit ? 'Editar Asignatura' : 'Nueva Asignatura',
            form: (data) => `
                <div class="mb-3">
                    <label class="form-label">Nombre</label>
                    <input type="text" id="m_nombre" class="form-control" value="${data?.nombre || ''}" required placeholder="Matemáticas, Lenguaje, Ciencias...">
                </div>
                <div class="mb-3">
                    <label class="form-label">Descripción</label>
                    <textarea id="m_descripcion" class="form-control" rows="3" placeholder="Breve descripción del curso...">${data?.descripcion || ''}</textarea>
                </div>
                <div class="mb-4">
                    <label class="form-label">Créditos</label>
                    <input type="number" id="m_creditos" class="form-control" value="${data?.creditos || ''}" min="1" max="20" placeholder="3, 4, 5...">
                </div>
                <button class="btn btn-primary btn-3d w-100" onclick="saveEntity('asignatura', ${id})">
                    <i class="fas fa-save me-2"></i>${isEdit ? 'Guardar Cambios' : 'Crear'}
                </button>
            `
        },
        calificacion: {
            title: isEdit ? 'Editar Calificación' : 'Nueva Calificación',
            form: async (data) => {
                const [estudiantes, profesores, asignaturas] = await Promise.all([
                    fetch(`${API_URL}/estudiantes`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
                    fetch(`${API_URL}/profesores`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
                    fetch(`${API_URL}/asignaturas`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json())
                ]);

                // Si es profesor, preseleccionarlo
                let profesorId = data?.profesor_id;
                if (!isEdit && currentUser.role === 'Profesor') {
                    const profesor = profesores.find(p => p.nombres === currentUser.username);
                    if (profesor) profesorId = profesor.id;
                }

                return `
                    <div class="mb-3">
                        <label class="form-label">Estudiante</label>
                        <select id="m_estudiante_id" class="form-select" required>
                            <option value="">Seleccionar...</option>
                            ${estudiantes.map(e => `<option value="${e.id}" ${data?.estudiante_id === e.id ? 'selected' : ''}>${e.nombres} ${e.apellidos}</option>`).join('')}
                        </select>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Profesor</label>
                        <select id="m_profesor_id" class="form-select" required ${currentUser.role === 'Profesor' ? 'disabled' : ''}>
                            <option value="">Seleccionar...</option>
                            ${profesores.map(p => `<option value="${p.id}" ${profesorId === p.id ? 'selected' : ''}>${p.nombres} ${p.apellidos}</option>`).join('')}
                        </select>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Asignatura</label>
                        <select id="m_asignatura_id" class="form-select" required>
                            <option value="">Seleccionar...</option>
                            ${asignaturas.map(a => `<option value="${a.id}" ${data?.asignatura_id === a.id ? 'selected' : ''}>${a.nombre}</option>`).join('')}
                        </select>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Nota</label>
                        <input type="number" id="m_nota" class="form-control" value="${data?.nota || ''}" min="0" max="10" step="0.1" required>
                        <div class="form-text text-muted">
                            <i class="fas fa-info-circle me-1"></i> Nota en escala de 0 a 10. Ejemplo: 6.5, 8.0, 9.7
                        </div>
                    </div>
                    <div class="mb-4">
                        <label class="form-label">Observación</label>
                        <textarea id="m_observacion" class="form-control" rows="3" placeholder="Comentarios adicionales sobre la calificación...">${data?.observacion || ''}</textarea>
                    </div>
                    <button class="btn btn-primary btn-3d w-100" onclick="saveEntity('calificacion', ${id})">
                        <i class="fas fa-save me-2"></i>${isEdit ? 'Guardar Cambios' : 'Crear'}
                    </button>
                `;
            }
        }
    };

    document.getElementById('modalTitle').textContent = config[type].title;
    let bodyContent;
    if (isEdit) {
        let url;
        if (type === 'calificacion') {
            url = `${API_URL}/calificaciones/${id}`;
        } else {
            url = `${API_URL}/${type}s/${id}`;
        }
        const data = await fetch(url, {
            headers: { Authorization: `Bearer ${token}` }
        }).then(r => r.json());
        bodyContent = typeof config[type].form === 'function' ? await config[type].form(data) : config[type].form(data);
    } else {
        bodyContent = typeof config[type].form === 'function' ? await config[type].form() : config[type].form();
    }
    document.getElementById('modalBody').innerHTML = bodyContent;
    mainModal.show();
}

// ==========================================
// GUARDAR / ELIMINAR
// ==========================================
async function saveEntity(type, id) {
    let body = {};
    const isEdit = id !== null;

    switch (type) {
        case 'estudiante':
        case 'profesor':
            body = {
                nombres: document.getElementById('m_nombres').value,
                apellidos: document.getElementById('m_apellidos').value,
                documento: document.getElementById('m_documento').value,
                correo: document.getElementById('m_correo').value || null
            };
            break;
        case 'asignatura':
            body = {
                nombre: document.getElementById('m_nombre').value,
                descripcion: document.getElementById('m_descripcion').value || null,
                creditos: document.getElementById('m_creditos').value ? parseInt(document.getElementById('m_creditos').value) : null
            };
            break;
        case 'calificacion':
            body = {
                estudiante_id: parseInt(document.getElementById('m_estudiante_id').value),
                profesor_id: parseInt(document.getElementById('m_profesor_id').value),
                asignatura_id: parseInt(document.getElementById('m_asignatura_id').value),
                nota: parseFloat(document.getElementById('m_nota').value),
                observacion: document.getElementById('m_observacion').value || null
            };
            break;
    }

    try {
        let url;
        const endpoints = {
            'estudiante': 'estudiantes',
            'profesor': 'profesores',
            'asignatura': 'asignaturas',
            'calificacion': 'calificaciones'
        };
        const endpoint = endpoints[type];
        
        if (type === 'calificacion') {
            url = isEdit ? `${API_URL}/calificaciones/${id}` : `${API_URL}/calificaciones`;
        } else {
            url = isEdit ? `${API_URL}/${endpoint}/${id}` : `${API_URL}/${endpoint}`;
        }
        const method = isEdit ? 'PUT' : 'POST';
        
        await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(body)
        });
        
        mainModal.hide();
        setActiveTab(type === 'calificacion' ? 'calificaciones' : type + 's');
        if (type === 'estudiante' || type === 'profesor' || type === 'asignatura') {
            loadStats();
        }
    } catch (err) {
        alert('Error al guardar');
    }
}

async function deleteEntity(type, id) {
    if (!confirm('¿Está seguro?')) return;
    
    try {
        let url;
        const endpoints = {
            'estudiante': 'estudiantes',
            'profesor': 'profesores',
            'asignatura': 'asignaturas',
            'calificacion': 'calificaciones'
        };
        const endpoint = endpoints[type];
        
        if (type === 'calificacion') {
            url = `${API_URL}/calificaciones/${id}`;
        } else {
            url = `${API_URL}/${endpoint}/${id}`;
        }
        await fetch(url, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` }
        });
        setActiveTab(type === 'calificacion' ? 'calificaciones' : endpoint);
        if (type === 'estudiante' || type === 'profesor' || type === 'asignatura') {
            loadStats();
        }
    } catch (err) {
        alert('Error al eliminar');
    }
}
