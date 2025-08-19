<template>
    <div class="form-container">
        <div class="form-card">
            <h2 class="form-title">Crear Nueva Orden</h2>
            <form @submit.prevent="handleSubmit">

                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-list"></i> Seleccionar Platillos:
                    </label>
                    <MultiSelect v-model="selectedPlatillos" :options="platillos" optionLabel="nombre"
                        placeholder="Selecciona los platillos" @change="calcularTotal" filter />
                </div>

                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-table"></i> Seleccionar Mesa:
                    </label>
                    <Dropdown v-model="selectedMesa" :options="mesas" optionLabel="numero"
                        placeholder="Selecciona una mesa" />
                </div>

                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-dollar"></i> Total:
                    </label>
                    <InputText v-model="total" disabled />
                </div>
                <Button icon="pi pi-check-circle" label="Crear Orden" class="submit-button" type="submit" />
            </form>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import MultiSelect from 'primevue/multiselect';
import Dropdown from 'primevue/dropdown';
import InputText from 'primevue/inputtext';
import Button from 'primevue/button';

const platillos = ref([]);
const mesas = ref([]);
const selectedPlatillos = ref([]);
const selectedMesa = ref(null);
const total = ref(0);

const cargarDatos = async () => {
    try {
        const platillosResponse = await axios.get('http://localhost:3001/api/platillo');
        platillos.value = platillosResponse.data;

        const mesasResponse = await axios.get('http://localhost:3001/api/mesa');
        mesas.value = mesasResponse.data.filter(mesa => mesa.disponible === true);
    } catch (error) {
        console.error('Error cargando datos:', error);
    }
};

onMounted(() => {
    cargarDatos();
})

const calcularTotal = () => {
    total.value = selectedPlatillos.value.reduce((sum, platillo) => sum + platillo.precio, 0);
};

const handleSubmit = async () => {
    if (!selectedMesa.value || selectedPlatillos.value.length === 0) {
        alert("Selecciona al menos un platillo y una mesa.");
        return;
    }

    try {
        const nuevaOrden = {
            platillos: selectedPlatillos.value.map(p => p._id),
            mesa: selectedMesa.value._id,
            total: total.value
        };

        const response = await axios.post('http://localhost:3001/api/orden', nuevaOrden);
        console.log('Orden creada con éxito:', response.data);

        selectedPlatillos.value = [];
        selectedMesa.value = null;
        total.value = 0;
        await cargarDatos();


    } catch (error) {
        console.error('Error al crear la orden:', error.response ? error.response.data : error.message);
        alert('Hubo un error al crear la orden. Por favor, revisa la consola para más detalles.');
    }
};
</script>

<style scoped>
.form-container {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
    padding: 20px;
}

.form-card {
    background: white;
    border-radius: 20px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
    padding: 40px;
    width: 100%;
    max-width: 500px;
}

.form-title {
    color: #bf132d;
    font-size: 28px;
    font-weight: 700;
    text-align: center;
    margin-bottom: 30px;
}

.form-group {
    margin-bottom: 25px;
}

.form-label {
    display: block;
    margin-bottom: 8px;
    font-weight: 600;
    color: #333;
}

:deep(.p-inputtext),
:deep(.p-multiselect),
:deep(.p-dropdown) {
    width: 100%;
    padding: 12px;
    border: 2px solid #e0e0e0;
    border-radius: 8px;
    font-size: 16px;
    transition: all 0.3s ease;
}

:deep(.p-inputtext:focus),
:deep(.p-multiselect:focus),
:deep(.p-dropdown:focus) {
    border-color: #bf132d;
    box-shadow: 0 0 0 2px rgba(191, 19, 45, 0.2);
}

:deep(.submit-button) {
    width: 100%;
    padding: 12px;
    background: linear-gradient(135deg, #bf132d 0%, #7b0d1e 100%);
    border: none;
    border-radius: 8px;
    color: white;
    font-size: 18px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
}

:deep(.submit-button:hover) {
    background: linear-gradient(135deg, #7b0d1e 0%, #bf132d 100%);
}
</style>