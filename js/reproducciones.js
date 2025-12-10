// js/reproducciones.js
const API_BASE = 'http://localhost:8080/api';

export async function registrarReproduccion(data) {
    try {
        const response = await fetch(`${API_BASE}/reproducciones`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error(`Error: ${response.status}`);
        mostrarAlerta('Reproducción registrada', 'success');
        document.getElementById('formReproduccion').reset();
    } catch (error) {
        mostrarAlerta(error.message, 'danger');
    }
}

export async function listarReproduccionesPorUsuario(idUsuario) {
    try {
        const response = await fetch(`${API_BASE}/reproducciones/usuario/${idUsuario}`);
        if (!response.ok) throw new Error(`Error: ${response.status}`);
        const reproducciones = await response.json();
        renderizarTabla(reproducciones);
        mostrarAlerta('Reproducciones cargadas', 'success');
    } catch (error) {
        mostrarAlerta(error.message, 'danger');
    }
}

export async function obtenerPromedioCalificaciones(idContenido) {
    try {
        const response = await fetch(`${API_BASE}/reproducciones/contenidos/${idContenido}/promedio-calificaciones`);
        if (!response.ok) throw new Error(`Error: ${response.status}`);
        const promedio = await response.json();
        document.getElementById('resultadoPromedio').textContent = `Promedio: ${promedio}`;
        mostrarAlerta('Promedio calculado', 'success');
    } catch (error) {
        mostrarAlerta(error.message, 'danger');
    }
}

function renderizarTabla(reproducciones) {
    const tbody = document.querySelector('#tablaReproducciones tbody');
    tbody.innerHTML = reproducciones.map(r => `
        <tr>
            <td>${r.id}</td>
            <td>${r.usuario.id}</td>
            <td>${r.contenido.id}</td>
            <td>${r.fechaHora}</td>
            <td>${r.duracionReproducidaMinutos}</td>
            <td>${r.calificacion}</td>
        </tr>
    `).join('');
}

function mostrarAlerta(mensaje, tipo) {
    const alertContainer = document.getElementById('alertContainer');
    alertContainer.innerHTML = `<div class="alert alert-${tipo} alert-dismissible fade show" role="alert">${mensaje}<button type="button" class="btn-close" data-bs-dismiss="alert"></button></div>`;
}

// Event listeners (agregados para los botones)
document.getElementById('btnConsultarReproduccionesUsuario').addEventListener('click', () => {
    const idUsuario = document.getElementById('usuarioIdConsulta').value;
    if (idUsuario) listarReproduccionesPorUsuario(idUsuario);
    else mostrarAlerta('Ingresa un ID de usuario válido', 'warning');
});

document.getElementById('btnConsultarPromedio').addEventListener('click', () => {
    const idContenido = document.getElementById('contenidoIdPromedio').value;
    if (idContenido) obtenerPromedioCalificaciones(idContenido);
    else mostrarAlerta('Ingresa un ID de contenido válido', 'warning');
});

// Event listener para el formulario
document.getElementById('formReproduccion').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {
        usuarioId: parseInt(document.getElementById('usuarioId').value),
        contenidoId: parseInt(document.getElementById('contenidoId').value),
        fechaHora: document.getElementById('fechaHora').value,
        duracionReproducidaMinutos: parseInt(document.getElementById('duracionReproducidaMinutos').value),
        calificacion: parseInt(document.getElementById('calificacion').value)
    };
    registrarReproduccion(data);
});