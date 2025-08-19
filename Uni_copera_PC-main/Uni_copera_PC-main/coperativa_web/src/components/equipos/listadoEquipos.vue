<template>
    <div class="equipos-container">
        <Toast />
        <div class="header-section">
            <h1 class="title">Lista de Equipos</h1>
            <router-link to="/nuevoEquipo">
                <Button icon="pi pi-plus-circle" label="Agregar Equipo" style="background-color: #0d497b;"
                    class="create-button" />
            </router-link>
        </div>

        <div class="filters-section">
            <div class="search-bar">
                <i class="pi pi-search"></i>
                <InputText v-model="searchQuery" placeholder="Buscar equipo..." class="w-full" />
            </div>
            <Dropdown v-model="selectedEstado" :options="estados" optionLabel="label" optionValue="value"
                placeholder="Estado" class="w-full estado-dropdown" :f="true" showClear filterBy="label" />
        </div>
        <ConfirmDialog />

        <DataTable :value="filteredEquipos" stripedRows paginator :rows="10" 
            :rowsPerPageOptions="[5,10,20,50]" tableStyle="min-width: 50rem">
            <Column field="nombre" header="Nombre" sortable></Column>
            <Column field="serial" header="Serial" sortable></Column>
            <Column field="perifericos" header="Periféricos"></Column>
            <Column header="Salón">
                <template #body="{data}">
                    {{ data.salon ? data.salon.nombre : 'No asignado' }}
                </template>
            </Column>
            <Column header="Estado" sortable sortField="estado">
                <template #body="{data}">
                    <Tag :value="getEstadoText(data.estado)" 
                        :severity="getEstadoSeverity(data.estado)" />
                </template>
            </Column>
            <Column header="Acciones" style="width: 150px;">
                <template #body="{data}">
                    <div class="flex gap-2">
                        <Button icon="pi pi-pencil" severity="info" rounded 
                            @click="editarEquipo(data._id)" />
                        <Button icon="pi pi-trash" severity="danger" rounded 
                            @click="confirmarEliminacion(data)" />

                    </div>
                </template>
            </Column>
        </DataTable>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import axios from 'axios';
import { useConfirm } from 'primevue/useconfirm';
import { useToast } from 'primevue/usetoast';
import { useRouter } from 'vue-router';
import Button from 'primevue/button';
import InputText from 'primevue/inputtext';
import Dropdown from 'primevue/dropdown';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Tag from 'primevue/tag';
import ConfirmDialog from 'primevue/confirmdialog';
import Toast from 'primevue/toast';

const equipos = ref([]);
const estados = ref([
    { label: 'Todos', value: null },
    { label: 'Disponible', value: 1 },
    { label: 'En Uso', value: 2 },
    { label: 'En Mantenimiento', value: 3 },
    { label: 'Eliminado', value: 0 }
]);
const estadosFiltrados = ref([
    { label: 'Disponible', value: 1 },
    { label: 'En Uso', value: 2 },
    { label: 'En Mantenimiento', value: 3 },
    { label: 'Eliminado', value: 0 }
]);
const selectedEstado = ref(null);
const searchQuery = ref('');
const confirm = useConfirm();
const toast = useToast();
const router = useRouter();

const fetchEquipos = async () => {
    try {
        const response = await axios.get('http://localhost:3001/api/equipos');
        equipos.value = response.data;
    } catch (error) {
        console.error('Error al obtener los equipos:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudieron cargar los equipos',
            life: 3000
        });
    }
};

onMounted(fetchEquipos);

const filteredEquipos = computed(() => {
    let filtered = equipos.value;

    if (searchQuery.value) {
        filtered = filtered.filter(equipo =>
            equipo.nombre.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
            (equipo.serial && equipo.serial.toLowerCase().includes(searchQuery.value.toLowerCase())) ||
            (equipo.salon && equipo.salon.nombre.toLowerCase().includes(searchQuery.value.toLowerCase()))
        );
    }

    if (selectedEstado.value !== null) {
        filtered = filtered.filter(equipo => equipo.estado === selectedEstado.value);
    }

    return filtered;
});

//Cris

const confirmarEliminacion = (equipo) => {
    confirm.require({
        message: `¿Está seguro de que desea eliminar el equipo "${equipo.nombre}" permanentemente?`,
        header: 'Confirmar Eliminación',
        icon: 'pi pi-exclamation-triangle',
        accept: () => eliminarEquipo(equipo._id),
        reject: () => { }
    });
};

const eliminarEquipo = async (id) => {
    try {
        await axios.delete(`http://localhost:3001/api/equipos/${id}`);
        await fetchEquipos();
        toast.add({
            severity: 'success',
            summary: 'Eliminado',
            detail: 'Equipo eliminado correctamente',
            life: 3000
        });
    } catch (error) {
        console.error('Error al eliminar equipo:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo eliminar el equipo',
            life: 3000
        });
    }
};


const cambiarEstado = async (equipo, nuevoEstado = null) => {
    try {
        const estado = nuevoEstado !== null ? nuevoEstado : equipo.estado;
        await axios.put(`http://localhost:3001/api/equipos/${equipo._id}/estado`, { estado });
        await fetchEquipos();
        toast.add({
            severity: 'success',
            summary: 'Éxito',
            detail: `Estado del equipo "${equipo.nombre}" actualizado.`,
            life: 3000
        });
    } catch (error) {
        console.error('Error al cambiar estado del equipo', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Hubo un problema al actualizar el equipo',
            life: 3000
        });
    }
};

const editarEquipo = (id) => {
    router.push(`/editarEquipo/${id}`);
};

const getEstadoText = (estado) => {
    switch (estado) {
        case 0: return 'Eliminado';
        case 1: return 'Disponible';
        case 2: return 'En Uso';
        case 3: return 'Mantenimiento';
        default: return 'Desconocido';
    }
};

const getEstadoSeverity = (estado) => {
    switch (estado) {
        case 0: return 'danger';
        case 1: return 'success';
        case 2: return 'warning';
        case 3: return 'info';
        default: return null;
    }
};
</script>

<style scoped>
.equipos-container {
    padding: 2rem;
    background-color: #f8f9fa;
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
    font-size: 2.5rem;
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

.filters-section {
    display: flex;
    gap: 1rem;
    margin-bottom: 2rem;
    background-color: white;
    padding: 1rem;
    border-radius: 10px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.search-bar {
    flex: 1;
    position: relative;
}

.search-bar i {
    position: absolute;
    left: 1rem;
    top: 50%;
    transform: translateY(-50%);
    color: #666;
}

.search-bar :deep(input) {
    padding-left: 2.5rem;
    border-radius: 25px;
    border: 1px solid #ddd;
    transition: all 0.3s ease;
}

.search-bar :deep(input:focus) {
    border-color: #4caf50;
    box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.2);
}

.estado-dropdown {
    min-width: 200px;
}

.estado-dropdown :deep(.p-dropdown) {
    border-radius: 25px;
}

.estado-dropdown :deep(.p-dropdown:hover) {
    border-color: #4caf50;
}

.estado-dropdown :deep(.p-dropdown-label) {
    padding-left: 1rem;
}

@media (max-width: 768px) {
    .header-section {
        flex-direction: column;
        align-items: flex-start;
        gap: 1rem;
    }

    .filters-section {
        flex-direction: column;
    }

    .estado-dropdown {
        width: 100%;
    }
}

:deep(.p-datatable) {
    background: white;
    border-radius: 10px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

:deep(.p-datatable .p-datatable-header) {
    background: #f8f9fa;
    border: none;
}

:deep(.p-datatable .p-datatable-tbody > tr) {
    transition: background-color 0.2s;
}

:deep(.p-datatable .p-datatable-tbody > tr:hover) {
    background-color: #f0f4f8;
}

:deep(.p-datatable .p-column-title) {
    font-weight: 600;
    color: #4a5568;
}
</style>