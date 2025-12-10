// js/dashboard.js
const API_BASE = 'http://localhost:8080/api';

export async function listarContenidos() {
    try {
        const response = await fetch(`${API_BASE}/contenidos`);
        if (!response.ok) throw new Error(`Error: ${response.status}`);
        const contenidos = await response.json();
        renderizarContenidosEnCards(contenidos);
        mostrarAlerta('Contenidos cargados exitosamente', 'success');
    } catch (error) {
        mostrarAlerta(error.message, 'danger');
    }
}

async function cargarEstadisticas() {
    try {
        const contenidosResponse = await fetch(`${API_BASE}/contenidos`);
        const contenidos = await contenidosResponse.json();
        document.getElementById('totalContenidos').textContent = contenidos.length;
    } catch (error) {
        console.error('Error cargando estadísticas:', error);
    }
}

function renderizarContenidosEnCards(contenidos) {
    const container = document.getElementById('contenidosCards');
    container.innerHTML = contenidos.map(c => `
        <div class="col-md-4 mb-4">
            <div class="card h-100">
                <div class="card-body">
                    <h5 class="card-title">${c.titulo}</h5>
                    <p class="card-text">${c.descripcion}</p>
                    <p class="card-text"><strong>Categoría:</strong> ${c.categoria}</p>
                    <p class="card-text"><strong>Duración:</strong> ${c.duracionMinutos} min</p>
                    <p class="card-text"><strong>Año:</strong> ${c.anioEstreno}</p>
                    <p class="card-text"><strong>Exclusivo Premium:</strong> ${c.exclusivoPremium ? 'Sí' : 'No'}</p>
                    <p class="card-text"><strong>Precio:</strong> $${c.precio}</p>
                </div>
            </div>
        </div>
    `).join('');
}

function mostrarAlerta(mensaje, tipo) {
    const alertContainer = document.getElementById('alertContainer');
    alertContainer.innerHTML = `<div class="alert alert-${tipo} alert-dismissible fade show" role="alert">${mensaje}<button type="button" class="btn-close" data-bs-dismiss="alert"></button></div>`;
}

// Inicializar
cargarEstadisticas();
listarContenidos();