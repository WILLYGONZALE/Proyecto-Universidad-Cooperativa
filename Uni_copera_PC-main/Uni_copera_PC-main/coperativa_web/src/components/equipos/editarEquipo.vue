<template>
    <div class="form-container">
        <div class="form-card">
            <h2 class="form-title">Editar Equipo</h2>
            <form @submit.prevent="handleSubmit">
                <!-- Nombre -->
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-desktop"></i> Nombre:
                    </label>
                    <InputText v-model="v$.equipo.nombre.$model" placeholder="Nombre del equipo"
                        :class="{ 'p-invalid': v$.equipo.nombre.$error }" />
                    <small v-if="v$.equipo.nombre.$error" class="p-error">
                        {{ v$.equipo.nombre.$errors[0].$message }}
                    </small>
                </div>

                <!-- Periféricos -->
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-keyboard"></i> Periféricos:
                    </label>
                    <InputText v-model="equipo.perifericos" placeholder="Periféricos incluidos" />
                </div>

                <!-- Serial -->
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-barcode"></i> Serial:
                    </label>
                    <InputText v-model="equipo.serial" placeholder="Número de serie" />
                </div>

                <!-- Estado -->
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-info-circle"></i> Estado:
                    </label>
                    <Dropdown v-model="equipo.estado" :options="estadosEquipo" optionLabel="label" optionValue="value"
                        placeholder="Seleccione el estado" />
                </div>

                <!-- Salón -->
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-building"></i> Salón:
                    </label>
                    <Dropdown v-model="equipo.salon" :options="salones" optionLabel="nombre" optionValue="_id"
                        placeholder="Asignar a salón" />
                </div>

                <Button type="submit" label="Actualizar Equipo" icon="pi pi-check" class="submit-button" />
            </form>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useVuelidate } from '@vuelidate/core';
import { required } from '@vuelidate/validators';
import axios from 'axios';
import { useToast } from 'primevue/usetoast';
import Dropdown from 'primevue/dropdown';

const toast = useToast();
const route = useRoute();
const router = useRouter();

const equipo = ref({
    nombre: '',
    perifericos: '',
    serial: '',
    estado: 1,
    salon: null
});

const estadosEquipo = ref([
    { label: 'Disponible', value: 1 },
    { label: 'En Uso', value: 2 },
    { label: 'Mantenimiento', value: 3 },
]);

const salones = ref([]);

const rules = {
    equipo: {
        nombre: { required }
    }
};

const v$ = useVuelidate(rules, { equipo });

const fetchEquipo = async () => {
    try {
        const response = await axios.get(`http://localhost:3001/api/equipos/${route.params.id}`);
        equipo.value = {
            ...response.data,
            salon: response.data.salon?._id || null
        };
    } catch (error) {
        console.error('Error al obtener el equipo:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo cargar el equipo',
            life: 3000
        });
        router.push('/listadoEquipos');
    }
};

const fetchSalones = async () => {
    try {
        const response = await axios.get('http://localhost:3001/api/salon');
        salones.value = response.data;
    } catch (error) {
        console.error('Error al cargar salones:', error);
    }
};

const handleSubmit = async () => {
    const isValid = await v$.value.$validate();
    if (!isValid) return;

    try {
        await axios.put(`http://localhost:3001/api/equipos/${route.params.id}`, equipo.value);
        toast.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Equipo actualizado correctamente',
            life: 3000
        });
        router.push('/listadoEquipos');
    } catch (error) {
        console.error('Error al actualizar:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.error || 'Error al actualizar el equipo',
            life: 3000
        });
    }
};

onMounted(() => {
    fetchEquipo();
    fetchSalones();
});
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
    max-width: 600px;
    transition: all 0.3s ease;
}

.form-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15);
}

.form-title {
    color: #00abc8;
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

.form-label i {
    margin-right: 8px;
    color: #00abc8;
}

:deep(.p-inputtext) {
    width: 100%;
    padding: 12px;
    border: 2px solid #e0e0e0;
    border-radius: 8px;
    font-size: 16px;
    transition: all 0.3s ease;
}

:deep(.p-inputtext:focus) {
    border-color: #00abc8;
    box-shadow: 0 0 0 2px rgba(191, 19, 45, 0.2);
}

:deep(.p-inputtext.is-invalid) {
    border-color: #dc3545;
}

:deep(.p-dropdown) {
    width: 100%;
}

:deep(.p-inputswitch) {
    margin-right: 8px;
}

.error-message {
    color: #dc3545;
    font-size: 14px;
    margin-top: 5px;
}

:deep(.submit-button) {
    width: 100%;
    padding: 12px;
    background: linear-gradient(135deg, #00abc8 0%, #0d467b 100%);
    border: none;
    border-radius: 8px;
    color: white;
    font-size: 18px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
}

:deep(.submit-button:hover) {
    background: linear-gradient(135deg, #0d497b 0%, #00abc8 100%);
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(19, 71, 191, 0.3);
}

:deep(.submit-button:active) {
    transform: translateY(0);
    box-shadow: none;
}

:deep(.submit-button:disabled) {
    background: #cccccc;
    cursor: not-allowed;
}

@media (max-width: 600px) {
    .form-card {
        padding: 30px;
    }

    .form-title {
        font-size: 24px;
    }
}
</style>