<template>
    <div class="reservas-container">
        <Toast />
        <div class="header-section">
            <h1 class="title">Listado de Reservas</h1>
            <router-link to="/crearReserva">
                <Button icon="pi pi-plus-circle" style="background-color: #0d497b;" label="Nueva Reserva"
                    class="create-button" />
            </router-link>
            <Button icon="pi pi-file-excel" severity="success" label="Exportar Excel" @click="exportToExcel" />
        </div>

        <ConfirmDialog />
        <div class="card">
            <DataTable :value="reservas" stripedRows tableStyle="min-width: 50rem">
                <Column field="fechaIni" header="Fecha Inicio">
                    <template #body="{ data }">
                        {{ formatDate(data.fechaIni) }}
                    </template>
                </Column>
                <Column field="fechaFin" header="Fecha Fin">
                    <template #body="{ data }">
                        {{ formatDate(data.fechaFin) }}
                    </template>
                </Column>
                <Column header="Estudiante">
                    <template #body="{ data }">
                        <div v-if="data.estudiante">
                            {{ data.estudiante.tipo_identificacion }} -
                            {{ data.estudiante.numero_identificacion }}<br>
                            {{ data.estudiante.primer_nombre }}
                            {{ data.estudiante.primer_apellido }}
                        </div>
                        <div v-else>No asignado</div>
                    </template>
                </Column>
                <Column header="Equipo">
                    <template #body="{ data }">
                        <div v-if="data.equipo">
                            {{ data.equipo.serial }} - {{ data.equipo.nombre }}
                        </div>
                        <div v-else>No asignado</div>
                    </template>
                </Column>
                <Column header="Estado">
                    <template #body="{ data }">
                        <Tag :value="getEstadoText(data.estado)" :severity="getEstadoSeverity(data.estado)" />
                    </template>
                </Column>
                <Column header="Acciones">
                    <template #body="{ data }">
                        <Button icon="pi pi-pencil" severity="info" variant="text" raised rounded
                            @click="editarReserva(data._id)" aria-label="Edit" />
                        <Button icon="pi pi-trash" @click="confirmarEliminacion(data)" severity="danger" variant="text"
                            raised rounded aria-label="Cancel" />
                    </template>
                </Column>
            </DataTable>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import { useConfirm } from "primevue/useconfirm";
import ConfirmDialog from 'primevue/confirmdialog';
import { useToast } from 'primevue/usetoast';
import Toast from 'primevue/toast';
import { useRouter } from 'vue-router';
import { utils, writeFile } from 'xlsx';


const router = useRouter();
const reservas = ref([]);
const confirm = useConfirm();
const toast = useToast();

// Estados de reserva (deberías tener estos definidos en tu backend)
const ESTADO_RESERVA = {
    pendiente: 0,
    activo: 1,
    finalizada: 2
};

const getEstadoText = (estado) => {
    switch (estado) {
        case ESTADO_RESERVA.pendiente: return 'Pendiente';
        case ESTADO_RESERVA.activo: return 'Activo';
        case ESTADO_RESERVA.finalizada: return 'Finalizada';
        default: return 'Desconocido';
    }
};

const getEstadoSeverity = (estado) => {
    switch (estado) {
        case ESTADO_RESERVA.pendiente: return 'info';
        case ESTADO_RESERVA.activo: return 'succes';
        case ESTADO_RESERVA.finalizada: return 'danger';
        default: return 'info';
    }
};

const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

const fetchReservas = async () => {
    try {
        const response = await axios.get('http://localhost:3001/api/reserva', {
            params: {
                populate: 'estudiante,equipo'
            }
        });
        reservas.value = response.data;
    } catch (error) {
        console.error('Error al obtener las reservas:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudieron cargar las reservas',
            life: 3000
        });
    }
};

const confirmarEliminacion = (reserva) => {
    confirm.require({
        message: `¿Está seguro de que desea eliminar la reserva del ${formatDate(reserva.fechaIni)}?`,
        header: 'Confirmar Eliminación',
        icon: 'pi pi-exclamation-triangle',
        accept: async () => {
            try {
                await axios.delete(`http://localhost:3001/api/reserva/${reserva._id}`);
                await fetchReservas();
                toast.add({
                    severity: 'success',
                    summary: 'Eliminado',
                    detail: 'Reserva eliminada',
                    life: 3000
                });
            } catch (error) {
                console.error('Error al eliminar la reserva:', error);
                toast.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'No se pudo eliminar la reserva',
                    life: 3000
                });
            }
        }
    });
};

const editarReserva = (id) => {
    router.push(`/editarReserva/${id}`);
};

onMounted(fetchReservas);


const exportToExcel = () => {
    // Preparar los datos
    const dataToExport = reservas.value.map(reserva => ({
        'Fecha Inicio': formatDate(reserva.fechaIni),
        'Fecha Fin': formatDate(reserva.fechaFin),
        'Estudiante': reserva.estudiante ? 
            `${reserva.estudiante.tipo_identificacion} - ${reserva.estudiante.numero_identificacion}` : 'N/A',
        'Nombre Estudiante': reserva.estudiante ? 
            `${reserva.estudiante.primer_nombre} ${reserva.estudiante.primer_apellido}` : 'N/A',
        'Equipo': reserva.equipo ? 
            `${reserva.equipo.serial} - ${reserva.equipo.nombre}` : 'N/A',
        'Estado': getEstadoText(reserva.estado),
        'Salón': reserva.salon?.nombre || 'N/A'
    }));

    // Crear hoja de trabajo
    const worksheet = utils.json_to_sheet(dataToExport);
    
    // Ajustar anchos de columnas
    const columnWidths = [
        { wch: 20 }, // Fecha Inicio
        { wch: 20 }, // Fecha Fin
        { wch: 25 }, // Estudiante
        { wch: 25 }, // Nombre Estudiante
        { wch: 30 }, // Equipo
        { wch: 15 }, // Estado
        { wch: 20 }  // Salón
    ];
    worksheet['!cols'] = columnWidths;

    // Crear libro de Excel
    const workbook = utils.book_new();
    utils.book_append_sheet(workbook, worksheet, 'Reservas');

    // Generar archivo
    const date = new Date();
    const filename = `Reservas_${date.toISOString().split('T')[0]}.xlsx`;
    
    writeFile(workbook, filename);
    
    toast.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Archivo Excel generado correctamente',
        life: 3000
    });
};
</script>

<style scoped>
.reservas-container {
    padding: 20px;
}

.header-section {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
    padding-bottom: 1rem;
    border-bottom: 2px solid #e0e0e0;
}

.title {
    font-size: 2rem;
    font-weight: 700;
    color: #333;
    margin: 0;
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
}

.create-button {
    border: none;
    padding: 0.75rem 1.5rem;
    font-size: 1rem;
    font-weight: 600;
    transition: all 0.3s ease;
}

.create-button:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}
</style>