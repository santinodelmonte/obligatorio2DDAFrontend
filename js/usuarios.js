// js/usuarios.js
const API_BASE = 'http://localhost:8080/api';

export async function listarUsuarios() {
    try {
        const response = await fetch(`${API_BASE}/usuarios`);
        if (!response.ok) throw new Error(`Error: ${response.status}`);
        const usuarios = await response.json();
        renderizarTabla(usuarios);
        mostrarAlerta('Lista cargada exitosamente', 'success');
    } catch (error) {
        mostrarAlerta(error.message, 'danger');
    }
}

export async function crearUsuario(data, tipo) {
    try {
        const endpoint = tipo === 'premium' ? `${API_BASE}/usuarios/premium` : `${API_BASE}/usuarios/estandar`;
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error(`Error: ${response.status}`);
        mostrarAlerta('Usuario creado', 'success');
        listarUsuarios();
        limpiarFormulario();
    } catch (error) {
        mostrarAlerta(error.message, 'danger');
    }
}

export async function editarUsuario(id, data) {
    try {
        const response = await fetch(`${API_BASE}/usuarios/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error(`Error: ${response.status}`);
        mostrarAlerta('Usuario actualizado', 'success');
        listarUsuarios();
        limpiarFormulario();
    } catch (error) {
        mostrarAlerta(error.message, 'danger');
    }
}

export async function eliminarUsuario(id) {
    if (!confirm('¿Eliminar usuario?')) return;
    try {
        const response = await fetch(`${API_BASE}/usuarios/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error(`Error: ${response.status}`);
        mostrarAlerta('Usuario eliminado', 'success');
        listarUsuarios();
    } catch (error) {
        mostrarAlerta(error.message, 'danger');
    }
}

export async function filtrarUsuarios(tipo, desde, hasta) {
    try {
        let url = `${API_BASE}/usuarios/filtrar?`;
        if (tipo) url += `tipo=${tipo}&`;
        if (desde) url += `desde=${desde}&`;
        if (hasta) url += `hasta=${hasta}&`;
        url = url.slice(0, -1); // Remover último &
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Error: ${response.status}`);
        const usuarios = await response.json();
        renderizarTabla(usuarios);
        mostrarAlerta('Filtros aplicados', 'success');
    } catch (error) {
        mostrarAlerta(error.message, 'danger');
    }
}

function renderizarTabla(usuarios) {
    const tbody = document.querySelector('#tablaUsuarios tbody');
    tbody.innerHTML = usuarios.map(u => `
        <tr>
            <td>${u.id}</td>
            <td>${u.nombreCompleto}</td>
            <td>${u.email}</td>
            <td>${u.tipo_usuario}</td>
            <td>${u.fechaRegistro}</td>
            <td>${u.fechaInicioPremium || 'N/A'}</td>
            <td>
                <button class="btn btn-sm btn-warning" onclick="cargarParaEditar(${u.id})">Editar</button>
                <button class="btn btn-sm btn-danger" onclick="eliminarUsuario(${u.id})">Eliminar</button>
            </td>
        </tr>
    `).join('');
}

export function cargarParaEditar(id) {
    fetch(`${API_BASE}/usuarios/${id}`)
        .then(response => {
            if (!response.ok) throw new Error(`Error: ${response.status}`);
            return response.json();
        })
        .then(usuario => {
            document.getElementById('usuarioId').value = usuario.id;
            document.getElementById('tipoUsuario').value = usuario.tipo_usuario.toLowerCase();
            document.getElementById('nombreCompleto').value = usuario.nombreCompleto;
            document.getElementById('email').value = usuario.email;
            document.getElementById('fechaRegistro').value = usuario.fechaRegistro;
            if (usuario.tipo_usuario === 'PREMIUM') {
                document.getElementById('campoFechaPremium').style.display = 'block';
                document.getElementById('fechaInicioPremium').value = usuario.fechaInicioPremium;
            } else {
                document.getElementById('campoFechaPremium').style.display = 'none';
            }
            document.getElementById('tituloFormulario').textContent = 'Editar Usuario';
            document.getElementById('btnSubmit').textContent = 'Actualizar';
        })
        .catch(error => mostrarAlerta(error.message, 'danger'));
}

export function limpiarFormulario() {
    document.getElementById('formUsuario').reset();
    document.getElementById('usuarioId').value = '';
    document.getElementById('campoFechaPremium').style.display = 'none';
    document.getElementById('tituloFormulario').textContent = 'Crear Usuario';
    document.getElementById('btnSubmit').textContent = 'Crear';
}

function mostrarAlerta(mensaje, tipo) {
    const alertContainer = document.getElementById('alertContainer');
    alertContainer.innerHTML = `<div class="alert alert-${tipo} alert-dismissible fade show" role="alert">${mensaje}<button type="button" class="btn-close" data-bs-dismiss="alert"></button></div>`;
}

// Event listeners
document.getElementById('tipoUsuario').addEventListener('change', () => {
    const tipo = document.getElementById('tipoUsuario').value;
    document.getElementById('campoFechaPremium').style.display = tipo === 'premium' ? 'block' : 'none';
});

document.getElementById('formUsuario').addEventListener('submit', (e) => {
    e.preventDefault();
    const tipo = document.getElementById('tipoUsuario').value;
    const data = {
        nombreCompleto: document.getElementById('nombreCompleto').value,
        email: document.getElementById('email').value,
        fechaRegistro: document.getElementById('fechaRegistro').value
    };
    if (tipo === 'premium') {
        data.fechaInicioPremium = document.getElementById('fechaInicioPremium').value;
    }
    const id = document.getElementById('usuarioId').value;
    if (id) editarUsuario(id, data);
    else crearUsuario(data, tipo);
});

document.getElementById('filtroTipo').addEventListener('change', () => filtrarUsuarios(
    document.getElementById('filtroTipo').value,
    document.getElementById('filtroDesde').value,
    document.getElementById('filtroHasta').value
));

// Inicializar
listarUsuarios();