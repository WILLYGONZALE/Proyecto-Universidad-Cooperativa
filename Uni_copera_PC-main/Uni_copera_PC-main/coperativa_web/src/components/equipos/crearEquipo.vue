<template>
    <div class="form-container">
        <div class="form-card">
            <h2 class="form-title">Crear Nuevo Equipo</h2>
            <form @submit.prevent="handleSubmit">
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-desktop"></i> Nombre del Equipo:
                    </label>
                    <InputText v-model="v$.nuevoEquipo.nombre.$model" placeholder="Ingresa el nombre del equipo"
                        :class="{ 'p-invalid': v$.nuevoEquipo.nombre.$error }" />
                    <small v-if="v$.nuevoEquipo.nombre.$error" class="p-error">
                        {{ v$.nuevoEquipo.nombre.$errors[0].$message }}
                    </small>
                </div>

                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-list"></i> Periféricos:
                    </label>
                    <InputText v-model="nuevoEquipo.perifericos" placeholder="Ingresa los periféricos (opcional)" />
                </div>

                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-barcode"></i> Serial:
                    </label>
                    <InputText v-model="nuevoEquipo.serial" placeholder="Ingresa el serial (opcional)" />
                </div>

                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-check-circle"></i> Estado:
                    </label>
                    <Dropdown v-model="nuevoEquipo.estado" :options="estadosEquipo" optionLabel="label" 
                        optionValue="value" placeholder="Selecciona el estado"
                        :class="{ 'p-invalid': v$.nuevoEquipo.estado.$error }" />
                    <small v-if="v$.nuevoEquipo.estado.$error" class="p-error">
                        {{ v$.nuevoEquipo.estado.$errors[0].$message }}
                    </small>
                </div>

                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-building"></i> Salón:
                    </label>
                    <Dropdown v-model="nuevoEquipo.salon" :options="salonesDisponibles" optionLabel="nombre" 
                        optionValue="_id" placeholder="Asignar a salón (opcional)" />
                </div>

                <Button 
                    icon="pi pi-check-circle" 
                    label="Crear Equipo" 
                    class="submit-button" 
                    type="submit"
                    :loading="loading"
                />
            </form>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, computed  } from 'vue';
import axios from 'axios';
import InputText from 'primevue/inputtext';
import Button from 'primevue/button';
import Dropdown from 'primevue/dropdown';
import { useToast } from 'primevue/usetoast';
import { useRouter } from 'vue-router';
import { useVuelidate } from '@vuelidate/core';
import { required, minLength, maxLength, helpers } from '@vuelidate/validators';

const toast = useToast();
const router = useRouter();
const loading = ref(false);
const salonesDisponibles = ref([]);

const estadosEquipo = ref([
    { label: 'Disponible', value: 1 },
    { label: 'En Uso', value: 2 },
    { label: 'En Mantenimiento', value: 3 },
    { label: 'Eliminado', value: 0 }
]);

const nuevoEquipo = ref({
    nombre: '',
    perifericos: '',
    serial: '',
    estado: 1, // Por defecto Disponible
    salon: null
});

const rules = computed(() => ({
    nuevoEquipo: {
        nombre: {
            required: helpers.withMessage('El nombre del equipo es requerido', required),
            minLength: helpers.withMessage('Mínimo 3 caracteres', minLength(3)),
            maxLength: helpers.withMessage('Máximo 50 caracteres', maxLength(50))
        },
        estado: {
            required: helpers.withMessage('El estado es requerido', required)
        }
    }
}));
const v$ = useVuelidate(rules, { nuevoEquipo });

// Obtener salones disponibles al cargar el componente
onMounted(async () => {
    try {
        loading.value = true;
        const response = await axios.get('http://localhost:3001/api/salon');
        salonesDisponibles.value = response.data;
    } catch (error) {
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudieron cargar los salones disponibles',
            life: 3000
        });
        console.error('Error al obtener salones:', error);
    } finally {
        loading.value = false;
    }
});

const handleSubmit = async () => {
    const isValid = await v$.value.$validate();

    if (!isValid) {
        toast.add({
            severity: 'error',
            summary: 'Error de validación',
            detail: 'Por favor corrija los errores en el formulario',
            life: 3000
        });
        return;
    }

    loading.value = true;

    try {
        // Preparar el payload según el modelo de Equipo
        const payload = {
            nombre: nuevoEquipo.value.nombre,
            perifericos: nuevoEquipo.value.perifericos,
            serial: nuevoEquipo.value.serial,
            estado: nuevoEquipo.value.estado,
            salon: nuevoEquipo.value.salon || undefined // Enviar undefined si es null
        };

        const response = await axios.post('http://localhost:3001/api/equipos', payload);

        toast.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Equipo creado correctamente',
            life: 3000
        });

        setTimeout(() => {
            router.push({ name: 'listadoEquipos' });
            loading.value = false;
        }, 2000);

    } catch (error) {
        loading.value = false;
        console.error('Error al crear el equipo:', error);
        
        let errorMessage = 'Error al crear el equipo';
        if (error.response?.data?.error) {
            errorMessage = error.response.data.error;
        }

        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: errorMessage,
            life: 3000
        });
    }
};
</script>

<style scoped>
/* Mantenemos los mismos estilos del componente original */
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

:deep(.p-inputtext),
:deep(.p-inputnumber),
:deep(.p-dropdown) {
    width: 100%;
    padding: 12px;
    border: 2px solid #e0e0e0;
    border-radius: 8px;
    font-size: 16px;
    transition: all 0.3s ease;
}

:deep(.p-inputtext:focus),
:deep(.p-inputnumber:focus),
:deep(.p-dropdown:focus) {
    border-color: #00abc8;
    box-shadow: 0 0 0 2px rgba(191, 19, 45, 0.2);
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
    box-shadow: 0 5px 15px rgba(19, 71, 191, 0.3);
}

.p-error {
    color: #ef4444;
    font-size: 0.875rem;
    margin-top: 0.25rem;
    display: block;
}

:deep(.p-invalid) {
    border-color: #ef4444 !important;
}

:deep(.p-invalid:focus) {
    box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.2) !important;
}

:deep(.p-button.p-button-loading) {
    position: relative;
}

:deep(.p-button.p-button-loading .p-button-label) {
    visibility: hidden;
}

:deep(.p-button.p-button-loading .p-button-loading-icon) {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    color: white;
}

@keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}

:deep(.p-button-loading-icon) {
    animation: spin 1s linear infinite;
}
</style>