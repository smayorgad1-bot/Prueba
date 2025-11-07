let actividades = JSON.parse(localStorage.getItem('actividades') || '[]');
let editingId = null;

// Cargar actividades
function loadActividades() {
    const tbody = document.getElementById('actividadesBody');
    const emptyState = document.getElementById('emptyActividades');
    
    // Verificar actividades atrasadas
    actividades.forEach(act => {
        if (act.estado !== 'completada' && act.estado !== 'cancelada') {
            const fechaFin = new Date(act.fecha_fin_planificada);
            const hoy = new Date();
            if (fechaFin < hoy) {
                act.estado = 'atrasada';
            }
        }
    });
    localStorage.setItem('actividades', JSON.stringify(actividades));

    if (actividades.length === 0) {
        tbody.innerHTML = '';
        emptyState.style.display = 'block';
        updateStats();
        return;
    }

    emptyState.style.display = 'none';
    tbody.innerHTML = actividades.map(item => {
        const estadoBadge = getEstadoBadge(item.estado);
        const prioridadBadge = getPrioridadBadge(item.prioridad);
        
        return `
            <tr>
                <td>${item.codigo}</td>
                <td>${item.titulo}</td>
                <td>${item.tipo}</td>
                <td><span class="badge ${prioridadBadge}">${item.prioridad}</span></td>
                <td><span class="badge ${estadoBadge}">${item.estado.replace('_', ' ')}</span></td>
                <td>
                    <div class="progress" style="height: 25px;">
                        <div class="progress-bar ${getProgressBarClass(item.porcentaje_avance)}" 
                             style="width: ${item.porcentaje_avance}%" 
                             role="progressbar">
                            ${item.porcentaje_avance}%
                        </div>
                    </div>
                </td>
                <td>${Utils.formatDate(item.fecha_inicio_planificada)}</td>
                <td>${Utils.formatDate(item.fecha_fin_planificada)}</td>
                <td>${item.responsable || '-'}</td>
                <td>
                    <button class="btn btn-sm btn-outline-primary" onclick="editActividad('${item.id}')">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteActividad('${item.id}')">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');

    updateStats();
}

// Actualizar estadísticas
function updateStats() {
    const total = actividades.length;
    const completadas = actividades.filter(a => a.estado === 'completada').length;
    const enProgreso = actividades.filter(a => a.estado === 'en_progreso').length;
    const atrasadas = actividades.filter(a => a.estado === 'atrasada').length;

    document.getElementById('totalActividades').textContent = total;
    document.getElementById('completadas').textContent = completadas;
    document.getElementById('enProgreso').textContent = enProgreso;
    document.getElementById('atrasadas').textContent = atrasadas;
}

// Obtener badge según estado
function getEstadoBadge(estado) {
    const badges = {
        pendiente: 'bg-secondary',
        en_progreso: 'bg-primary',
        completada: 'bg-success',
        atrasada: 'bg-danger',
        cancelada: 'bg-dark'
    };
    return badges[estado] || 'bg-secondary';
}

// Obtener badge según prioridad
function getPrioridadBadge(prioridad) {
    const badges = {
        baja: 'bg-info',
        media: 'bg-warning',
        alta: 'bg-danger',
        urgente: 'bg-dark'
    };
    return badges[prioridad] || 'bg-secondary';
}

// Obtener clase de barra de progreso
function getProgressBarClass(porcentaje) {
    if (porcentaje === 100) return 'bg-success';
    if (porcentaje >= 50) return 'bg-primary';
    if (porcentaje >= 25) return 'bg-warning';
    return 'bg-secondary';
}

// Guardar actividad
function saveActividad(event) {
    event.preventDefault();
    
    if (!Utils.validateForm('formActividad')) return;

    const porcentaje = parseInt(document.getElementById('porcentaje_avance').value) || 0;
    let estado = document.getElementById('estado').value;
    
    // Si el porcentaje es 100%, marcar como completada
    if (porcentaje === 100) {
        estado = 'completada';
    }

    const actividad = {
        id: editingId || Utils.generateId(),
        codigo: document.getElementById('codigo').value,
        titulo: document.getElementById('titulo').value,
        tipo: document.getElementById('tipo').value,
        prioridad: document.getElementById('prioridad').value,
        estado: estado,
        fecha_inicio_planificada: document.getElementById('fecha_inicio').value,
        fecha_fin_planificada: document.getElementById('fecha_fin').value,
        responsable: document.getElementById('responsable').value,
        porcentaje_avance: porcentaje,
        descripcion: document.getElementById('descripcion').value,
        fecha_creacion: actividades.find(a => a.id === editingId)?.fecha_creacion || new Date().toISOString()
    };

    if (editingId) {
        const index = actividades.findIndex(a => a.id === editingId);
        actividades[index] = actividad;
        Utils.showAlert('Actividad actualizada correctamente', 'success');
    } else {
        actividades.push(actividad);
        Utils.showAlert('Actividad agregada correctamente', 'success');
    }

    localStorage.setItem('actividades', JSON.stringify(actividades));
    loadActividades();
    bootstrap.Modal.getInstance(document.getElementById('modalActividad')).hide();
    resetForm();
}

// Editar actividad
function editActividad(id) {
    const actividad = actividades.find(a => a.id === id);
    if (!actividad) return;

    editingId = id;
    document.getElementById('modalActividadTitle').textContent = 'Editar Actividad';
    document.getElementById('actividadId').value = id;
    document.getElementById('codigo').value = actividad.codigo;
    document.getElementById('titulo').value = actividad.titulo;
    document.getElementById('tipo').value = actividad.tipo;
    document.getElementById('prioridad').value = actividad.prioridad;
    document.getElementById('estado').value = actividad.estado;
    document.getElementById('fecha_inicio').value = actividad.fecha_inicio_planificada;
    document.getElementById('fecha_fin').value = actividad.fecha_fin_planificada;
    document.getElementById('responsable').value = actividad.responsable || '';
    document.getElementById('porcentaje_avance').value = actividad.porcentaje_avance || 0;
    document.getElementById('descripcion').value = actividad.descripcion || '';

    new bootstrap.Modal(document.getElementById('modalActividad')).show();
}

// Eliminar actividad
function deleteActividad(id) {
    if (!confirm('¿Estás seguro de eliminar esta actividad?')) return;

    actividades = actividades.filter(a => a.id !== id);
    localStorage.setItem('actividades', JSON.stringify(actividades));
    loadActividades();
    Utils.showAlert('Actividad eliminada correctamente', 'success');
}

// Filtrar actividades
function filterActividades() {
    const search = document.getElementById('searchInput').value.toLowerCase();
    const estado = document.getElementById('estadoFilter').value;
    const tipo = document.getElementById('tipoFilter').value;
    const prioridad = document.getElementById('prioridadFilter').value;

    const tbody = document.getElementById('actividadesBody');
    const filtered = actividades.filter(item => {
        const matchesSearch = !search || 
            item.titulo.toLowerCase().includes(search) ||
            item.codigo.toLowerCase().includes(search);
        const matchesEstado = !estado || item.estado === estado;
        const matchesTipo = !tipo || item.tipo === tipo;
        const matchesPrioridad = !prioridad || item.prioridad === prioridad;

        return matchesSearch && matchesEstado && matchesTipo && matchesPrioridad;
    });

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" class="text-center text-muted">No se encontraron resultados</td></tr>';
        return;
    }

    tbody.innerHTML = filtered.map(item => {
        const estadoBadge = getEstadoBadge(item.estado);
        const prioridadBadge = getPrioridadBadge(item.prioridad);
        
        return `
            <tr>
                <td>${item.codigo}</td>
                <td>${item.titulo}</td>
                <td>${item.tipo}</td>
                <td><span class="badge ${prioridadBadge}">${item.prioridad}</span></td>
                <td><span class="badge ${estadoBadge}">${item.estado.replace('_', ' ')}</span></td>
                <td>
                    <div class="progress" style="height: 25px;">
                        <div class="progress-bar ${getProgressBarClass(item.porcentaje_avance)}" 
                             style="width: ${item.porcentaje_avance}%" 
                             role="progressbar">
                            ${item.porcentaje_avance}%
                        </div>
                    </div>
                </td>
                <td>${Utils.formatDate(item.fecha_inicio_planificada)}</td>
                <td>${Utils.formatDate(item.fecha_fin_planificada)}</td>
                <td>${item.responsable || '-'}</td>
                <td>
                    <button class="btn btn-sm btn-outline-primary" onclick="editActividad('${item.id}')">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteActividad('${item.id}')">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

// Resetear formulario
function resetForm() {
    editingId = null;
    document.getElementById('modalActividadTitle').textContent = 'Nueva Actividad';
    document.getElementById('formActividad').reset();
    document.getElementById('formActividad').classList.remove('was-validated');
    document.getElementById('porcentaje_avance').value = 0;
}

// Cuando se cierra el modal, resetear el formulario
document.getElementById('modalActividad').addEventListener('hidden.bs.modal', resetForm);

// Cargar al iniciar
loadActividades();


