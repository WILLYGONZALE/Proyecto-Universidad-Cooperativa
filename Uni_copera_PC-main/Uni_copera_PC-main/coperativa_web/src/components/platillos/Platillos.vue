<template>
    <div class="platillos-container">
        <Toast />
        <div class="header-section">
            <h1 class="title">Lista de Platillos</h1>
            <router-link to="/nuevoPlatillo">
                <Button icon="pi pi-plus-circle" label="Crear Platillo" style="background-color: #bf132d;"
                    class="create-button" />
            </router-link>
        </div>

        <div class="filters-section">
            <div class="search-bar">
                <i class="pi pi-search"></i>
                <InputText v-model="searchQuery" placeholder="Buscar platillo..." class="w-full" />
            </div>
            <Dropdown v-model="selectedCategory" :options="categories" optionLabel="label" optionValue="value"
                placeholder="Categoría" class="w-full category-dropdown" :filter="true" showClear filterBy="label" />
        </div>
        <ConfirmDialog />

        <div class="platillos-grid">
            <div v-for="platillo in filteredPlatillos" :key="platillo._id" class="platillo-card">
                <div class="category-icon">
                    <img :src="getCategoryImage(platillo.categoria)" :alt="platillo.categoria" />
                </div>
                <h2>{{ platillo.nombre }}</h2>
                <p>{{ platillo.descripcion }}</p>
                <p class="precio">Precio: ${{ platillo.precio.toFixed(2) }}</p>
                <div class="actions">
                    <router-link :to="`/editarPlatillo/${platillo._id}`">
                        <Button icon="pi pi-pencil" severity="info" variant="text" raised rounded />
                    </router-link>
                    <Button icon="pi pi-trash" @click="confirmarEliminacion(platillo)" severity="danger" variant="text"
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

import bebidasImg from '/src/assets/drink.png';
import platoPrincipalImg from '/src/assets/lunch.png';
import postresImg from '/src/assets/postre.png';
import defaultImg from '/src/assets/vue.svg';

const platillos = ref([]);
const categories = ref([
    { label: 'Todas', value: '' },
    { label: 'Bebidas', value: 'Bebidas' },
    { label: 'Plato Principal', value: 'Plato Principal' },
    { label: 'Postres', value: 'Postres' }
]);
const selectedCategory = ref('');
const searchQuery = ref('');
const confirm = useConfirm();
const toast = useToast();

const fetchPlatillos = async () => {
    try {
        const response = await axios.get('http://localhost:3001/api/platillo');
        platillos.value = response.data;
    } catch (error) {
        console.error('Error al obtener los platillos:', error);
    }
};

onMounted(fetchPlatillos);

const filteredPlatillos = computed(() => {
    let filtered = platillos.value;

    if (searchQuery.value) {
        filtered = filtered.filter(platillo =>
            platillo.nombre.toLowerCase().includes(searchQuery.value.toLowerCase())
        );
    }

    if (selectedCategory.value) {
        filtered = filtered.filter(platillo => platillo.categoria === selectedCategory.value);
    }

    return filtered;
});

const confirmarEliminacion = (platillo) => {
    confirm.require({
        message: `¿Está seguro de que desea eliminar el platillo "${platillo.nombre}"?`,
        header: 'Confirmar Eliminación',
        icon: 'pi pi-exclamation-triangle',
        accept: () => eliminarPlatillo(platillo),
        reject: () => { }
    });
};

const eliminarPlatillo = async (platillo) => {
    try {
        await axios.delete(`http://localhost:3001/api/platillo/${platillo._id}`);
        await fetchPlatillos();
        toast.add({
            severity: 'success',
            summary: 'Éxito',
            detail: `El platillo "${platillo.nombre}" ha sido eliminado correctamente.`,
            life: 5000
        });
    } catch (error) {
        console.error('Error al eliminar el platillo', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Hubo un problema al eliminar el platillo',
            life: 3000
        });
    }
};

const getCategoryImage = (categoria) => {
    switch (categoria) {
        case 'Bebidas':
            return bebidasImg;
        case 'Plato Principal':
            return platoPrincipalImg;
        case 'Postres':
            return postresImg;
        default:
            return defaultImg;
    }
};
</script>

<style scoped>
.platillos-container {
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

.category-dropdown {
    min-width: 200px;
}

.category-dropdown :deep(.p-dropdown) {
    border-radius: 25px;
}

.category-dropdown :deep(.p-dropdown:hover) {
    border-color: #4caf50;
}

.category-dropdown :deep(.p-dropdown-label) {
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

    .category-dropdown {
        width: 100%;
    }
}

.platillos-container {
    padding: 2rem;
}

.title {
    font-size: 2.5rem;
    margin-bottom: 1rem;
}

.filters {
    display: flex;
    gap: 1rem;
    margin-bottom: 2rem;
}

.platillos-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 2rem;
}

.platillo-card {
    background: #ffffff;
    border-radius: 15px;
    padding: 2rem;
    box-shadow: 8px 8px 15px #d1d9e6, -8px -8px 15px #ffffff;
    transition: all 0.3s ease;
}

.platillo-card:hover {
    transform: translateY(-5px);
    box-shadow: 12px 12px 20px #d1d9e6, -12px -12px 20px #ffffff;
}

.category-icon {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 80px;
    height: 80px;
    margin: 0 auto 1rem;
    border-radius: 50%;
    background: #f0f0f0;
}

.category-icon img {
    width: 50px;
    height: 50px;
    object-fit: contain;
}

.platillo-card h2 {
    font-size: 1.5rem;
    margin-bottom: 0.5rem;
    text-align: center;
}

.platillo-card p {
    margin-bottom: 0.5rem;
    text-align: center;
}

.precio {
    font-weight: bold;
    color: #bf132d;
}

.actions {
    display: flex;
    justify-content: center;
    gap: 1rem;
    margin-top: 1rem;
}

@media (max-width: 768px) {
    .filters {
        flex-direction: column;
    }

    .platillos-grid {
        grid-template-columns: 1fr;
    }
}
</style>