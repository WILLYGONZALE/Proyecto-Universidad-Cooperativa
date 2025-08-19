<template>
    <div class="form-container">
        <div class="form-card">
            <h2 class="form-title">Crear Nuevo Salón</h2>
            <form @submit.prevent="handleSubmit">
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-building"></i> Nombre del Salón:
                    </label>
                    <InputText v-model="v$.nuevoSalon.nombre.$model" placeholder="Ingresa el nombre del salón"
                        :class="{ 'p-invalid': v$.nuevoSalon.nombre.$error }" />
                    <small v-if="v$.nuevoSalon.nombre.$error" class="p-error">
                        {{ v$.nuevoSalon.nombre.$errors[0].$message }}
                    </small>
                </div>

                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-map-marker"></i> Ubicación:
                    </label>
                    <InputText v-model="v$.nuevoSalon.ubicacion.$model" placeholder="Ingresa la ubicación del salón"
                        :class="{ 'p-invalid': v$.nuevoSalon.ubicacion.$error }" />
                    <small v-if="v$.nuevoSalon.ubicacion.$error" class="p-error">
                        {{ v$.nuevoSalon.ubicacion.$errors[0].$message }}
                    </small>
                </div>

                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-desktop"></i> Equipos Disponibles:
                    </label>
                    <MultiSelect 
                        v-model="nuevoSalon.equipos" 
                        :options="equiposDisponibles" 
                        optionLabel="nombre"
                        optionValue="_id"
                        placeholder="Selecciona los equipos"
                        :filter="true"
                        :class="{ 'p-invalid': v$.nuevoSalon.equipos.$error }"
                    />
                    
                    <!-- Área de texto para mostrar equipos seleccionados -->
                    <div class="selected-equipos-container">
                        <label class="selected-equipos-label">Equipos seleccionados:</label>
                        <textarea 
                            class="selected-equipos-textarea"
                            readonly
                            :value="equiposSeleccionadosTexto"
                            placeholder="No hay equipos seleccionados"
                        ></textarea>
                    </div>
                    
                    <small v-if="v$.nuevoSalon.equipos.$error" class="p-error">
                        {{ v$.nuevoSalon.equipos.$errors[0].$message }}
                    </small>
                    <div v-if="equiposDisponibles.length === 0" class="p-mt-2">
                        <small class="p-error">No hay equipos disponibles para asignar</small>
                    </div>
                </div>

                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-check-circle"></i> Estado:
                    </label>
                    <div class="flex align-items-center">
                        <InputSwitch v-model="nuevoSalon.estado" />
                        <span class="ml-2">{{ nuevoSalon.estado ? 'Activo' : 'Inactivo' }}</span>
                    </div>
                </div>

                <Button 
                    icon="pi pi-check-circle" 
                    label="Crear Salón" 
                    class="submit-button" 
                    type="submit"
                    :loading="loading"
                    :disabled="loading || equiposDisponibles.length === 0"
                />
            </form>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';
import InputText from 'primevue/inputtext';
import Button from 'primevue/button';
import InputSwitch from 'primevue/inputswitch';
import MultiSelect from 'primevue/multiselect';
import { useToast } from 'primevue/usetoast';
import { useRouter } from 'vue-router';
import { useVuelidate } from '@vuelidate/core';
import { required, minLength, maxLength, helpers } from '@vuelidate/validators';

const toast = useToast();
const router = useRouter();
const loading = ref(false);
const equiposDisponibles = ref([]);

const nuevoSalon = ref({
    nombre: '',
    ubicacion: '',
    equipos: [],
    estado: true
});

// Computed para generar el texto de equipos seleccionados
const equiposSeleccionadosTexto = computed(() => {
    if (!nuevoSalon.value.equipos || nuevoSalon.value.equipos.length === 0) {
        return '';
    }
    
    return equiposDisponibles.value
        .filter(equipo => nuevoSalon.value.equipos.includes(equipo._id))
        .map((equipo, index) => `${index + 1}. ${equipo.nombre} (Serial: ${equipo.serial || 'N/A'})`)
        .join('\n');
});

const rules = computed(() => ({
    nuevoSalon: {
        nombre: {
            required: helpers.withMessage('El nombre del salón es requerido', required),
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

const v$ = useVuelidate(rules, { nuevoSalon });

// Obtener equipos disponibles al cargar el componente
onMounted(async () => {
    try {
        loading.value = true;
        const response = await axios.get('http://localhost:3001/api/equipos/disponibles');
        equiposDisponibles.value = response.data;
    } catch (error) {
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudieron cargar los equipos disponibles',
            life: 3000
        });
        console.error('Error al obtener equipos:', error);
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
        const payload = {
            ...nuevoSalon.value,
            estado: nuevoSalon.value.estado ? 1 : 0
        };

        const response = await axios.post('http://localhost:3001/api/salon', payload);

        toast.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Salón creado correctamente',
            life: 3000
        });

        setTimeout(() => {
            router.push({ name: 'listadoSalones' });
            loading.value = false;
        }, 2000);

    } catch (error) {
        loading.value = false;
        console.error('Error al crear el salón:', error);
        
        let errorMessage = 'Error al crear el salón';
        if (error.response?.data?.error === 'Algunos equipos no están disponibles o ya están asignados') {
            errorMessage = 'Algunos equipos seleccionados ya no están disponibles';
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
/* Estilos base (iguales a crearUsuario) */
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

/* Estilos para inputs (iguales a crearUsuario) */
:deep(.p-inputtext),
:deep(.p-inputnumber) {
    width: 100%;
    padding: 12px;
    border: 2px solid #e0e0e0;
    border-radius: 8px;
    font-size: 16px;
    transition: all 0.3s ease;
}

:deep(.p-inputtext:focus),
:deep(.p-inputnumber:focus) {
    border-color: #00abc8;
    box-shadow: 0 0 0 2px rgba(191, 19, 45, 0.2);
}

/* Estilos para botón (iguales a crearUsuario) */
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

/* Estilos para estado (iguales a crearUsuario) */
.flex {
    display: flex;
}

.align-items-center {
    align-items: center;
}

.ml-2 {
    margin-left: 0.5rem;
}

/* Estilos para errores (iguales a crearUsuario) */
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

/* Estilos para estado de carga (iguales a crearUsuario) */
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

/* Estilos específicos para MultiSelect (nuevos) */
:deep(.p-multiselect) {
    width: 100%;
    padding: 0.5rem;
    border: 2px solid #e0e0e0;
    border-radius: 8px;
    font-size: 16px;
    transition: all 0.3s ease;
}

:deep(.p-multiselect:not(.p-disabled):hover) {
    border-color: #00abc8;
}

:deep(.p-multiselect:not(.p-disabled).p-focus) {
    border-color: #00abc8;
    box-shadow: 0 0 0 2px rgba(0, 171, 200, 0.2);
}

:deep(.p-multiselect-panel) {
    border-radius: 8px;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
    border: 1px solid #e0e0e0;
}

:deep(.p-multiselect-items-wrapper) {
    border-radius: 8px;
}

:deep(.p-multiselect-item) {
    padding: 0.75rem 1.25rem;
}

:deep(.p-multiselect-header) {
    border-bottom: 1px solid #e0e0e0;
    padding: 0.75rem 1.25rem;
}

:deep(.p-multiselect-chip) {
    background: #00abc8;
    color: white;
    border-radius: 16px;
    padding: 4px 12px;
    margin: 2px;
}

:deep(.p-multiselect-token-icon) {
    color: white;
    margin-left: 0.5rem;
}

:deep(.p-multiselect-token) {
    background: #00abc8;
    color: white;
    border-radius: 16px;
    padding: 0.25rem 0.75rem;
    margin-right: 0.5rem;
}

:deep(.p-multiselect .p-multiselect-label) {
    padding: 0.75rem;
}

/* Mensaje cuando no hay equipos */
.no-equipos {
    color: #ef4444;
    font-size: 0.875rem;
    margin-top: 0.5rem;
}


/* Nuevos estilos para el área de equipos seleccionados */
.selected-equipos-container {
    margin-top: 1rem;
}

.selected-equipos-label {
    display: block;
    margin-bottom: 0.5rem;
    font-weight: 500;
    color: #4b5563;
}

.selected-equipos-textarea {
    width: 100%;
    min-height: 120px;
    padding: 0.75rem;
    border: 2px solid #e0e0e0;
    border-radius: 8px;
    font-family: inherit;
    font-size: 14px;
    line-height: 1.5;
    resize: vertical;
    background-color: #f9fafb;
    transition: border-color 0.3s ease;
    color: black;
}

.selected-equipos-textarea:focus {
    outline: none;
    border-color: #00abc8;
    box-shadow: 0 0 0 2px rgba(0, 171, 200, 0.2);
}

/* Ajustes para el MultiSelect */
:deep(.p-multiselect) {
    margin-bottom: 1rem;
}

/* Estilos para el texto dentro del textarea */
.selected-equipos-textarea {
    white-space: pre;
    overflow-y: auto;
}
</style>