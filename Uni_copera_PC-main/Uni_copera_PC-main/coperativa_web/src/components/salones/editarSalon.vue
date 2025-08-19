<template>
    <div class="form-container">
        <div class="form-card">
            <h2 class="form-title">Editar Salón</h2>
            <form @submit.prevent="handleSubmit">
                <!-- Nombre -->
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-building"></i> Nombre:
                    </label>
                    <InputText v-model="v$.salon.nombre.$model" placeholder="Nombre del salón"
                        :class="{ 'p-invalid': v$.salon.nombre.$error }" />
                    <small v-if="v$.salon.nombre.$error" class="p-error">
                        {{ v$.salon.nombre.$errors[0].$message }}
                    </small>
                </div>

                <!-- Ubicación -->
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-map-marker"></i> Ubicación:
                    </label>
                    <InputText v-model="v$.salon.ubicacion.$model" placeholder="Ubicación del salón"
                        :class="{ 'p-invalid': v$.salon.ubicacion.$error }" />
                    <small v-if="v$.salon.ubicacion.$error" class="p-error">
                        {{ v$.salon.ubicacion.$errors[0].$message }}
                    </small>
                </div>

                <!-- Equipos -->
                <div class="form-group">
    <label class="form-label">
        <i class="pi pi-desktop"></i> Equipos:
    </label>
    <MultiSelect
  v-model="salon.equipos"
  :options="equiposDisponibles"
  optionLabel="nombre"
  optionValue="_id"
  placeholder="Selecciona los equipos"
  :filter="true"
  class="w-full"
  :class="{ 'p-invalid': v$.salon.equipos.$error }"
>
  <template #value>
    <div class="p-multiselect-label">
      Seleccionados: {{ salon.equipos.length }}
    </div>
  </template>
</MultiSelect>




</div>

                <!-- Estado -->
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-check-circle"></i> Estado:
                    </label>
                    <div class="flex align-items-center">
                        <InputSwitch v-model="salon.estado" />
                        <span class="ml-2">{{ estadoTexto }}</span>
                    </div>
                </div>

                <Button icon="pi pi-check" label="Actualizar Salón" class="submit-button" type="submit"
                    :loading="loading" />
            </form>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useVuelidate } from '@vuelidate/core';
import { required, minLength, maxLength, helpers } from '@vuelidate/validators';
import axios from 'axios';
import { useToast } from 'primevue/usetoast';
import InputText from 'primevue/inputtext';
import MultiSelect from 'primevue/multiselect';
import InputSwitch from 'primevue/inputswitch';
import Button from 'primevue/button';

const toast = useToast();
const route = useRoute();
const router = useRouter();
const loading = ref(false);
const equiposDisponibles = ref([]);

const salon = ref({
    nombre: '',
    ubicacion: '',
    equipos: [],
    estado: true
});

const rules = computed(() => ({
    salon: {
        nombre: {
            required: helpers.withMessage('El nombre es requerido', required),
            minLength: helpers.withMessage('Mínimo 3 caracteres', minLength(3)),
            maxLength: helpers.withMessage('Máximo 50 caracteres', maxLength(50))
        },
        ubicacion: {
            required: helpers.withMessage('La ubicación es requerida', required),
            minLength: helpers.withMessage('Mínimo 5 caracteres', minLength(5)),
            maxLength: helpers.withMessage('Máximo 100 caracteres', maxLength(100))
        },
        equipos: {
            required: helpers.withMessage('Debe seleccionar al menos un equipo', required)
        }
    }
}));

const v$ = useVuelidate(rules, { salon });

const estadoTexto = computed(() => salon.value.estado ? 'Activo' : 'Inactivo');

const fetchSalon = async () => {
    try {
        loading.value = true;
        const response = await axios.get(`http://localhost:3001/api/salon/${route.params.id}`);
        const data = response.data;

        salon.value = {
            nombre: data.nombre,
            ubicacion: data.ubicacion,
            equipos: data.equipos.map(e => e._id),
            estado: data.estado === 1
        };

    } catch (error) {
        console.error('Error al obtener el salón:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo cargar el salón',
            life: 3000
        });
        router.push('/listadoSalones');
    } finally {
        loading.value = false;
    }
};

const fetchEquiposDisponibles = async () => {
    try {
        const response = await axios.get('http://localhost:3001/api/equipos/disponibles');
        equiposDisponibles.value = response.data;
    } catch (error) {
        console.error('Error al obtener equipos:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudieron cargar los equipos disponibles',
            life: 3000
        });
    }
};

const handleSubmit = async () => {
    const isValid = await v$.value.$validate();
    if (!isValid) return;

    try {
        loading.value = true;
        const payload = {
            nombre: salon.value.nombre,
            ubicacion: salon.value.ubicacion,
            equipos: salon.value.equipos,
            estado: salon.value.estado ? 1 : 0
        };

        await axios.put(`http://localhost:3001/api/salon/${route.params.id}`, payload);

        toast.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Salón actualizado correctamente',
            life: 3000
        });

        router.push('/listadoSalones');
    } catch (error) {
        console.error('Error al actualizar:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.error || 'Error al actualizar el salón',
            life: 3000
        });
    } finally {
        loading.value = false;
    }
};

onMounted(async () => {
    await fetchSalon();
    await fetchEquiposDisponibles();
});
</script>

<style scoped>

/* Mantener los mismos estilos que crearSalon.vue */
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
    box-shadow: 0 0 0 2px rgba(0, 171, 200, 0.2);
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

:deep(.p-error) {
    color: #ef4444;
    font-size: 0.875rem;
    margin-top: 0.25rem;
    display: block;
}
</style>