// js/contenidos.js
const API_BASE = 'http://localhost:8080/api';

export async function listarContenidos() {
    try {
        const response = await fetch(`${API_BASE}/contenidos`);
        if (!response.ok) throw new Error(`Error: ${response.status}`);
        const contenidos = await response.json();
        renderizarTabla(contenidos);
        mostrarAlerta('Lista cargada exitosamente', 'success');
    } catch (error) {
        mostrarAlerta(error.message, 'danger');
    }
}

export async function crearContenido(data) {
    try {
        const response = await fetch(`${API_BASE}/contenidos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error(`Error: ${response.status}`);
        mostrarAlerta('Contenido creado', 'success');
        listarContenidos();
        limpiarFormulario();
    } catch (error) {
        mostrarAlerta(error.message, 'danger');
    }
}

export async function editarContenido(id, data) {
    try {
        const response = await fetch(`${API_BASE}/contenidos/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error(`Error: ${response.status}`);
        mostrarAlerta('Contenido actualizado', 'success');
        listarContenidos();
        limpiarFormulario();
    } catch (error) {
        mostrarAlerta(error.message, 'danger');
    }
}

export async function eliminarContenido(id) {
    if (!confirm('¿Eliminar contenido?')) return;
    try {
        const response = await fetch(`${API_BASE}/contenidos/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error(`Error: ${response.status}`);
        mostrarAlerta('Contenido eliminado', 'success');
        listarContenidos();
    } catch (error) {
        mostrarAlerta(error.message, 'danger');
    }
}

export async function consultarContenidosPorReproducciones(n) {
    try {
        const response = await fetch(`${API_BASE}/contenidos/reproducciones/minimas/${n}`);
        if (!response.ok) throw new Error(`Error: ${response.status}`);
        const contenidos = await response.json();
        renderizarTablaConsultas(contenidos);
    } catch (error) {
        mostrarAlerta(error.message, 'danger');
    }
}

export async function consultarContenidosPorFecha(fecha) {
    try {
        const response = await fetch(`${API_BASE}/contenidos/reproducidos?fecha=${fecha}`);
        if (!response.ok) throw new Error(`Error: ${response.status}`);
        const contenidos = await response.json();
        renderizarTablaConsultas(contenidos);
    } catch (error) {
        mostrarAlerta(error.message, 'danger');
    }
}

function renderizarTabla(contenidos) {
    const tbody = document.querySelector('#tablaContenidos tbody');
    tbody.innerHTML = contenidos.map(c => `
        <tr>
            <td>${c.id}</td>
            <td>${c.titulo}</td>
            <td>${c.categoria}</td>
            <td>${c.duracionMinutos}</td>
            <td>${c.anioEstreno}</td>
            <td>${c.exclusivoPremium ? 'Sí' : 'No'}</td>
            <td>${c.precio}</td>
            <td>
                <button class="btn btn-sm btn-warning" onclick="cargarParaEditar(${c.id})">Editar</button>
                <button class="btn btn-sm btn-danger" onclick="eliminarContenido(${c.id})">Eliminar</button>
            </td>
        </tr>
    `).join('');
}

function renderizarTablaConsultas(contenidos) {
    const tbody = document.querySelector('#tablaConsultas tbody');
    tbody.innerHTML = contenidos.map(c => `
        <tr>
            <td>${c.id}</td>
            <td>${c.titulo}</td>
            <td>${c.categoria}</td>
        </tr>
    `).join('');
}

export function cargarParaEditar(id) {
    fetch(`${API_BASE}/contenidos/${id}`)
        .then(response => {
            if (!response.ok) throw new Error(`Error: ${response.status}`);
            return response.json();
        })
        .then(contenido => {
            document.getElementById('contenidoId').value = contenido.id;
            document.getElementById('titulo').value = contenido.titulo;
            document.getElementById('descripcion').value = contenido.descripcion;
            document.getElementById('categoria').value = contenido.categoria;
            document.getElementById('duracionMinutos').value = contenido.duracionMinutos;
            document.getElementById('anioEstreno').value = contenido.anioEstreno;
            document.getElementById('exclusivoPremium').checked = contenido.exclusivoPremium;
            document.getElementById('precio').value = contenido.precio;
            document.getElementById('tituloFormulario').textContent = 'Editar Contenido';
            document.getElementById('btnSubmit').textContent = 'Actualizar';
        })
        .catch(error => mostrarAlerta(error.message, 'danger'));
}

export function limpiarFormulario() {
    document.getElementById('formContenido').reset();
    document.getElementById('contenidoId').value = '';
    document.getElementById('tituloFormulario').textContent = 'Crear Contenido';
    document.getElementById('btnSubmit').textContent = 'Crear';
}

function mostrarAlerta(mensaje, tipo) {
    const alertContainer = document.getElementById('alertContainer');
    alertContainer.innerHTML = `<div class="alert alert-${tipo} alert-dismissible fade show" role="alert">${mensaje}<button type="button" class="btn-close" data-bs-dismiss="alert"></button></div>`;
}

// Event listeners (agregados para los botones de consultas)
document.getElementById('btnConsultarReproducciones').addEventListener('click', () => {
    const n = document.getElementById('minReproducciones').value;
    if (n) consultarContenidosPorReproducciones(n);
    else mostrarAlerta('Ingresa un número válido para N', 'warning');
});

document.getElementById('btnConsultarFecha').addEventListener('click', () => {
    const fecha = document.getElementById('fechaReproducidos').value;
    if (fecha) consultarContenidosPorFecha(fecha);
    else mostrarAlerta('Ingresa una fecha válida', 'warning');
});

// Event listeners existentes
document.getElementById('formContenido').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {
        titulo: document.getElementById('titulo').value,
        descripcion: document.getElementById('descripcion').value,
        categoria: document.getElementById('categoria').value,
        duracionMinutos: parseInt(document.getElementById('duracionMinutos').value),
        anioEstreno: parseInt(document.getElementById('anioEstreno').value),
        exclusivoPremium: document.getElementById('exclusivoPremium').checked,
        precio: parseFloat(document.getElementById('precio').value)
    };
    const id = document.getElementById('contenidoId').value;
    if (id) editarContenido(id, data);
    else crearContenido(data);
});

// Inicializar
listarContenidos();