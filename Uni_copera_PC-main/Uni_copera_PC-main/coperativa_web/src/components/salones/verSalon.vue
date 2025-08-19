<template>
    <div class="equipos-container">
        <Toast />
        <div class="header-section">
            <h1 class="title">Equipos del Salón: {{ salonNombre }}</h1>
        </div>

        <ConfirmDialog />
        <div class="card">
            <DataTable :value="equipos" stripedRows tableStyle="min-width: 50rem">
                <Column field="nombre" header="Nombre"></Column>
                <Column field="perifericos" header="Periféricos"></Column>
                <Column field="serial" header="Serial"></Column>
                <Column header="Estado">
                    <template #body="{ data }">
                        <Tag :value="getEstadoText(data.estado)" 
                                :severity="getEstadoSeverity(data.estado)" />
                        <Button icon="pi pi-sync" @click="cambiarEstado(data)" class="p-button-text ml-2"
                            v-tooltip="'Cambiar estado'" />
                    </template>
                </Column>
                <Column header="Acciones">
                    <template #body="{ data }">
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
import { useRoute } from 'vue-router';
import axios from 'axios';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import { useConfirm } from "primevue/useconfirm";
import ConfirmDialog from 'primevue/confirmdialog';
import { useToast } from 'primevue/usetoast';
import Toast from 'primevue/toast';

const route = useRoute();
const salonId = ref(route.params.id);
const salonNombre = ref('');
const equipos = ref([]);
const confirm = useConfirm();
const toast = useToast();

const ESTADO_EQUIPO = {
    eliminado: 0,
    disponible: 1,
    en_uso: 2,
    mantenimiento: 3
};

const getEstadoText = (estado) => {
    switch (estado) {
        case ESTADO_EQUIPO.disponible: return 'Disponible';
        case ESTADO_EQUIPO.en_uso: return 'En Uso';
        case ESTADO_EQUIPO.mantenimiento: return 'Mantenimiento';
        default: return 'Desconocido';
    }
};

const getEstadoSeverity = (estado) => {
    switch (estado) {
        case ESTADO_EQUIPO.disponible: return 'success';
        case ESTADO_EQUIPO.en_uso: return 'warning';
        case ESTADO_EQUIPO.mantenimiento: return 'danger';
        default: return 'info';
    }
};


const fetchSalonYEquipos = async () => {
    try {
        // Obtener información del salón
        const salonResponse = await axios.get(`http://localhost:3001/api/salon/${salonId.value}`);
        salonNombre.value = salonResponse.data.nombre;

        // Obtener equipos del salón
        const equiposResponse = await axios.get(`http://localhost:3001/api/equipos/salon/${salonId.value}`);
        equipos.value = equiposResponse.data;
    } catch (error) {
        console.error('Error al obtener los datos:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudieron cargar los equipos del salón',
            life: 3000
        });
    }
};

onMounted(fetchSalonYEquipos);


const confirmarEliminacion = (equipo) => {
    confirm.require({
        message: `¿Está seguro de que desea eliminar el equipo "${equipo.nombre}"?`,
        header: 'Confirmar Eliminación',
        icon: 'pi pi-exclamation-triangle',
        accept: async () => {
            try {
                await axios.put(`http://localhost:3001/api/equipos/${equipo._id}/quitar-salon`);
                await fetchSalonYEquipos();
                toast.add({
                    severity: 'success',
                    summary: 'Eliminado',
                    detail: 'Equipo eliminado',
                    life: 3000
                });
            } catch (error) {
                console.error('Error al eliminar el equipo:', error);
                toast.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'No se pudo eliminar el equipo',
                    life: 3000
                });
            }
        }
    });
};

const cambiarEstado = async (equipo) => {
    try {
        // Determinar el nuevo estado (rotar entre disponible, en_uso y mantenimiento)
        let nuevoEstado;
        switch (equipo.estado) {
            case ESTADO_EQUIPO.disponible:
                nuevoEstado = ESTADO_EQUIPO.en_uso;
                break;
            case ESTADO_EQUIPO.en_uso:
                nuevoEstado = ESTADO_EQUIPO.mantenimiento;
                break;
            default:
                nuevoEstado = ESTADO_EQUIPO.disponible;
        }

        await axios.put(`http://localhost:3001/api/equipos/${equipo._id}/estado`, {
            estado: nuevoEstado
        });

        // Actualizar el estado localmente
        equipo.estado = nuevoEstado;

        toast.add({
            severity: 'success',
            summary: 'Actualizado',
            detail: `Estado del equipo actualizado a ${getEstadoText(nuevoEstado)}`,
            life: 3000
        });

    } catch (error) {
        console.error('Error al actualizar el estado del equipo:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo actualizar el estado del equipo',
            life: 3000
        });
    }
};
</script>

<style scoped>
.equipos-container {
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

.ml-2 {
    margin-left: 0.5rem;
}
</style>