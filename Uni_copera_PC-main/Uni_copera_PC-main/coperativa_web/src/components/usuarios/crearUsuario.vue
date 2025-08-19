<template>
    <div class="form-container">
        <div class="form-card">
            <h2 class="form-title">Crear Nuevo Usuario</h2>
            <form @submit.prevent="handleSubmit">
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-id-card"></i> Tipo de Identificación:
                    </label>
                    <Dropdown v-model="v$.nuevoUsuario.tipo_identificacion.$model" :options="tiposIdentificacion"
                        placeholder="Selecciona el tipo"
                        :class="{ 'p-invalid': v$.nuevoUsuario.tipo_identificacion.$error }" />
                    <small v-if="v$.nuevoUsuario.tipo_identificacion.$error" class="p-error">
                        {{ v$.nuevoUsuario.tipo_identificacion.$errors[0].$message }}
                    </small>
                </div>

                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-hashtag"></i> Número de Identificación:
                    </label>
                    <InputNumber v-model="v$.nuevoUsuario.numero_identificacion.$model"
                        placeholder="Ingresa el número de identificación"
                        :class="{ 'p-invalid': v$.nuevoUsuario.numero_identificacion.$error }" />
                    <small v-if="v$.nuevoUsuario.numero_identificacion.$error" class="p-error">
                        {{ v$.nuevoUsuario.numero_identificacion.$errors[0].$message }}
                    </small>
                </div>

                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-user"></i> Primer Nombre:
                    </label>
                    <InputText v-model="v$.nuevoUsuario.primer_nombre.$model" placeholder="Ingresa el primer nombre"
                        :class="{ 'p-invalid': v$.nuevoUsuario.primer_nombre.$error }" />
                    <small v-if="v$.nuevoUsuario.primer_nombre.$error" class="p-error">
                        {{ v$.nuevoUsuario.primer_nombre.$errors[0].$message }}
                    </small>
                </div>

                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-user"></i> Segundo Nombre:
                    </label>
                    <InputText v-model="nuevoUsuario.segundo_nombre"
                        placeholder="Ingresa el segundo nombre (opcional)" />
                </div>

                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-user"></i> Primer Apellido:
                    </label>
                    <InputText v-model="v$.nuevoUsuario.primer_apellido.$model" placeholder="Ingresa el primer apellido"
                        :class="{ 'p-invalid': v$.nuevoUsuario.primer_apellido.$error }" />
                    <small v-if="v$.nuevoUsuario.primer_apellido.$error" class="p-error">
                        {{ v$.nuevoUsuario.primer_apellido.$errors[0].$message }}
                    </small>
                </div>

                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-user"></i> Segundo Apellido:
                    </label>
                    <InputText v-model="nuevoUsuario.segundo_apellido"
                        placeholder="Ingresa el segundo apellido (opcional)" />
                </div>

                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-phone"></i> Número de Celular:
                    </label>
                    <InputNumber v-model="v$.nuevoUsuario.numero_cel.$model" placeholder="Ingresa el número de celular"
                        :class="{ 'p-invalid': v$.nuevoUsuario.numero_cel.$error }" />
                    <small v-if="v$.nuevoUsuario.numero_cel.$error" class="p-error">
                        {{ v$.nuevoUsuario.numero_cel.$errors[0].$message }}
                    </small>
                </div>

                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-users"></i> Rol:
                    </label>
                    <Dropdown v-model="v$.nuevoUsuario.rol.$model" :options="roles" optionLabel="nombre"
                        optionValue="valor" placeholder="Selecciona el rol"
                        :class="{ 'p-invalid': v$.nuevoUsuario.rol.$error }" />
                    <small v-if="v$.nuevoUsuario.rol.$error" class="p-error">
                        {{ v$.nuevoUsuario.rol.$errors[0].$message }}
                    </small>
                </div>

                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-check-circle"></i> Estado:
                    </label>
                    <div class="flex align-items-center">
                        <InputSwitch v-model="nuevoUsuario.estado" />
                        <span class="ml-2">{{ nuevoUsuario.estado ? 'Activo' : 'Inactivo' }}</span>
                    </div>
                </div>

                <Button 
                    icon="pi pi-check-circle" 
                    label="Crear Usuario" 
                    class="submit-button" 
                    type="submit"
                    :loading="loading"
                    :disabled="loading"
                />
            </form>
        </div>
    </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import axios from 'axios';
import Dropdown from 'primevue/dropdown';
import InputText from 'primevue/inputtext';
import InputNumber from 'primevue/inputnumber';
import Button from 'primevue/button';
import InputSwitch from 'primevue/inputswitch';
import { useToast } from 'primevue/usetoast';
import { useRouter } from 'vue-router';
import { useVuelidate } from '@vuelidate/core';
import { required, numeric, minLength, maxLength, helpers } from '@vuelidate/validators';

const toast = useToast();
const router = useRouter();
const loading = ref(false);

const tiposIdentificacion = ref(['Cédula', 'Pasaporte', 'Tarjeta de Identidad', 'Cédula Extranjería']);

const roles = ref([
    { nombre: 'Estudiante', valor: 1 },
    { nombre: 'Profesor', valor: 2 },
]);

const nuevoUsuario = ref({
    tipo_identificacion: '',
    numero_identificacion: null,
    primer_nombre: '',
    segundo_nombre: '',
    primer_apellido: '',
    segundo_apellido: '',
    numero_cel: null,
    rol: null,
    estado: true
});

const rules = computed(() => ({
    nuevoUsuario: {
        tipo_identificacion: {
            required: helpers.withMessage('El tipo de identificación es requerido', required)
        },
        numero_identificacion: {
            required: helpers.withMessage('El número de identificación es requerido', required),
            minLength: helpers.withMessage('Mínimo 10 caracteres', minLength(10)),
        },
        primer_nombre: {
            required: helpers.withMessage('El primer nombre es requerido', required),
            minLength: helpers.withMessage('Mínimo 2 caracteres', minLength(2)),
            maxLength: helpers.withMessage('Máximo 50 caracteres', maxLength(50))
        },
        primer_apellido: {
            required: helpers.withMessage('El primer apellido es requerido', required),
            minLength: helpers.withMessage('Mínimo 2 caracteres', minLength(2)),
            maxLength: helpers.withMessage('Máximo 50 caracteres', maxLength(50))
        },
        numero_cel: {
            numeric: helpers.withMessage('Debe ser un número válido', numeric),
            minLength: helpers.withMessage('Mínimo 7 caracteres', minLength(7)),
            maxLength: helpers.withMessage('Máximo 15 caracteres', maxLength(15))
        },
        rol: {
            required: helpers.withMessage('El rol es requerido', required)
        }
    }
}));

const v$ = useVuelidate(rules, { nuevoUsuario });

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
        const response = await axios.post('http://localhost:3001/api/usuario', nuevoUsuario.value);

        toast.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Usuario creado correctamente',
            life: 3000
        });

        setTimeout(() => {
            router.push({ name: 'listaUsuarios' });
            loading.value = false;
        }, 2000);

    } catch (error) {
        loading.value = false;
        console.error('Error al crear el usuario:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: error.response?.data?.message || 'Error al crear el usuario',
            life: 3000
        });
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
:deep(.p-dropdown),
:deep(.p-inputnumber) {
    width: 100%;
    padding: 12px;
    border: 2px solid #e0e0e0;
    border-radius: 8px;
    font-size: 16px;
    transition: all 0.3s ease;
}

:deep(.p-inputtext:focus),
:deep(.p-dropdown:focus),
:deep(.p-inputnumber:focus) {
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

.flex {
    display: flex;
}

.align-items-center {
    align-items: center;
}

.ml-2 {
    margin-left: 0.5rem;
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