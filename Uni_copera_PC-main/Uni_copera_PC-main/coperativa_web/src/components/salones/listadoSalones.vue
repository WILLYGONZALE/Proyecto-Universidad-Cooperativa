<template>
    <div class="salones-container">
        <Toast />
        <div class="header-section">
            <h1 class="title">Lista de Salones</h1>
            <router-link to="/nuevoSalon">
                <Button icon="pi pi-plus-circle" label="Crear Salón" style="background-color: #0d497b;"
                    class="create-button" />
            </router-link>
        </div>

        <div class="filters-section">
            <div class="search-bar">
                <i class="pi pi-search"></i>
                <InputText v-model="searchQuery" placeholder="Buscar salón..." class="w-full" />
            </div>
            <Dropdown v-model="selectedEstado" :options="estados" optionLabel="label" optionValue="value"
                placeholder="Estado" class="w-full estado-dropdown" :f="true" showClear filterBy="label" />
        </div>
        <ConfirmDialog />

        <div class="salones-grid">
            <div v-for="salon in filteredSalones" :key="salon._id" class="salon-card">
                <div class="ubicacion-icon">
                    <i class="pi pi-map-marker" style="font-size: 2rem; color: #0d497b;"></i>
                </div>
                <h2>{{ salon.nombre }}</h2>
                <p><strong>Ubicación:</strong> {{ salon.ubicacion }}</p>
                <p><strong>Número de equipos:</strong> {{ salon.equipos ? salon.equipos.length : 0 }}</p>                <p class="estado" :class="getEstadoClass(salon.estado)">
                    Estado: {{ getEstadoText(salon.estado) }}
                </p>
                <div class="actions">
                    <router-link :to="`/verSalon/${salon._id}`">
                        <Button  severity="Contrast " variant="text" raised rounded label="ver equipos de este salon" />
                    </router-link>
                    <router-link :to="`/editarSalon/${salon._id}`">
                        <Button icon="pi pi-pencil" severity="info" variant="text" raised rounded />
                    </router-link>
                    <Button icon="pi pi-trash" @click="confirmarEliminacion(salon)" severity="danger" variant="text"
                        raised rounded />
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import axios from 'axios';
import { useConfirm } from 'primevue/useconfirm';
import { useToast } from 'primevue/usetoast';
import Button from 'primevue/button';
import InputText from 'primevue/inputtext';
import Dropdown from 'primevue/dropdown';
import ConfirmDialog from 'primevue/confirmdialog';
import Toast from 'primevue/toast';

const salones = ref([]);
const estados = ref([
    { label: 'Todos', value: null },
    { label: 'Disponible', value: 1 },
    { label: 'En Uso', value: 2 },
    { label: 'En Mantenimiento', value: 3 }
]);
const selectedEstado = ref(null);
const searchQuery = ref('');
const confirm = useConfirm();
const toast = useToast();



const fetchSalones = async () => {
    try {
        const response = await axios.get('http://localhost:3001/api/salon');
        salones.value = response.data;
    } catch (error) {
        console.error('Error al obtener los salones:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudieron cargar los salones',
            life: 3000
        });
    }
};

onMounted(fetchSalones);

const filteredSalones = computed(() => {
    let filtered = salones.value;

    if (searchQuery.value) {
        filtered = filtered.filter(salon =>
            salon.nombre.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
            salon.ubicacion.toLowerCase().includes(searchQuery.value.toLowerCase())
        );
    }

    if (selectedEstado.value !== null) {
        filtered = filtered.filter(salon => salon.estado === selectedEstado.value);
    }

    return filtered;
});

const confirmarEliminacion = (salon) => {
    confirm.require({
        message: `¿Está seguro de que desea eliminar el salón "${salon.nombre}"?`,
        header: 'Confirmar Eliminación',
        icon: 'pi pi-exclamation-triangle',
        accept: () => eliminarSalon(salon),
        reject: () => { }
    });
};

const eliminarSalon = async (salon) => {
    try {
        console.log("ID que se va a eliminar:", salon._id); // 👈 revisar esto
        await axios.delete(`http://localhost:3001/api/salon/${salon._id}`);
        await fetchSalones();
        toast.add({
            severity: 'success',
            summary: 'Éxito',
            detail: `El salón "${salon.nombre}" ha sido eliminado correctamente.`,
            life: 5000
        });
    } catch (error) {
        console.error('Error al eliminar el salón:', error.response?.data || error.message);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || 'Hubo un problema al eliminar el salón',
            life: 3000
        });
    }
};


const getEstadoText = (estado) => {
    switch (estado) {
        case 1: return 'Disponible';
        case 2: return 'En Uso';
        case 3: return 'En Mantenimiento';
        default: return 'Desconocido';
    }
};

const getEstadoClass = (estado) => {
    switch (estado) {
        case 1: return 'disponible';
        case 2: return 'en-uso';
        case 3: return 'mantenimiento';
        default: return '';
    }
};



</script>

<style scoped>
.salones-container {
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

.salones-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 2rem;
}

.salon-card {
    background: #ffffff;
    border-radius: 15px;
    padding: 2rem;
    box-shadow: 8px 8px 15px #d1d9e6, -8px -8px 15px #ffffff;
    transition: all 0.3s ease;
}

.salon-card:hover {
    transform: translateY(-5px);
    box-shadow: 12px 12px 20px #d1d9e6, -12px -12px 20px #ffffff;
}

.ubicacion-icon {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 80px;
    height: 80px;
    margin: 0 auto 1rem;
    border-radius: 50%;
    background: #f0f0f0;
}

.salon-card h2 {
    font-size: 1.5rem;
    margin-bottom: 0.5rem;
    text-align: center;
}

.salon-card p {
    margin-bottom: 0.5rem;
}

.estado {
    font-weight: bold;
    text-align: center;
    padding: 0.25rem 0.5rem;
    border-radius: 20px;
    display: inline-block;
}

.estado.disponible {
    background-color: #e6f7e6;
    color: #2e7d32;
}

.estado.en-uso {
    background-color: #fff3e0;
    color: #e65100;
}

.estado.mantenimiento {
    background-color: #ffebee;
    color: #c62828;
}

.actions {
    display: flex;
    justify-content: center;
    gap: 1rem;
    margin-top: 1rem;
}

@media (max-width: 768px) {
    .salones-grid {
        grid-template-columns: 1fr;
    }
}
</style>