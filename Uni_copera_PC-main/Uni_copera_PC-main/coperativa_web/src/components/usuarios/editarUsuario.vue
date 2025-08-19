<template>
    <div class="form-container">
        <div class="form-card">
            <h2 class="form-title">Editar Usuario</h2>
            <form @submit.prevent="handleSubmit">
                <!-- Tipo de Identificación -->
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-id-card"></i> Tipo de Identificación:
                    </label>
                    <Dropdown v-model="tipo_identificacion" :options="tiposIdentificacion" optionLabel="label" 
                        optionValue="value" placeholder="Seleccione un tipo" :class="{ 'is-invalid': v$.tipo_identificacion.$error }"
                        :disabled="loading" />
                    <small class="error-message" v-if="v$.tipo_identificacion.$error">
                        {{ v$.tipo_identificacion.$errors[0].$message }}
                    </small>
                </div>

                <!-- Número de Identificación -->
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-hashtag"></i> Número de Identificación:
                    </label>
                    <InputText v-model="numero_identificacion" :class="{ 'is-invalid': v$.numero_identificacion.$error }"
                        placeholder="Ingrese el número" :disabled="loading" />
                    <small class="error-message" v-if="v$.numero_identificacion.$error">
                        {{ v$.numero_identificacion.$errors[0].$message }}
                    </small>
                </div>

                <!-- Primer Nombre -->
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-user"></i> Primer Nombre:
                    </label>
                    <InputText v-model="primer_nombre" :class="{ 'is-invalid': v$.primer_nombre.$error }"
                        placeholder="Ingrese el primer nombre" :disabled="loading" />
                    <small class="error-message" v-if="v$.primer_nombre.$error">
                        {{ v$.primer_nombre.$errors[0].$message }}
                    </small>
                </div>

                <!-- Segundo Nombre -->
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-user"></i> Segundo Nombre:
                    </label>
                    <InputText v-model="segundo_nombre" placeholder="Ingrese el segundo nombre (opcional)" 
                        :disabled="loading" />
                </div>

                <!-- Primer Apellido -->
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-user"></i> Primer Apellido:
                    </label>
                    <InputText v-model="primer_apellido" :class="{ 'is-invalid': v$.primer_apellido.$error }"
                        placeholder="Ingrese el primer apellido" :disabled="loading" />
                    <small class="error-message" v-if="v$.primer_apellido.$error">
                        {{ v$.primer_apellido.$errors[0].$message }}
                    </small>
                </div>

                <!-- Segundo Apellido -->
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-user"></i> Segundo Apellido:
                    </label>
                    <InputText v-model="segundo_apellido" placeholder="Ingrese el segundo apellido (opcional)" 
                        :disabled="loading" />
                </div>

                <!-- Número de Celular -->
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-phone"></i> Número de Celular:
                    </label>
                    <InputText v-model="numero_cel" :class="{ 'is-invalid': v$.numero_cel.$error }"
                        placeholder="Ingrese el número de celular" :disabled="loading" />
                    <small class="error-message" v-if="v$.numero_cel.$error">
                        {{ v$.numero_cel.$errors[0].$message }}
                    </small>
                </div>

                <!-- Rol -->
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-shield"></i> Rol:
                    </label>
                    <Dropdown v-model="rol" :options="roles" optionLabel="label" optionValue="value" 
                        placeholder="Seleccione un rol" :class="{ 'is-invalid': v$.rol.$error }"
                        :disabled="loading" />
                    <small class="error-message" v-if="v$.rol.$error">
                        {{ v$.rol.$errors[0].$message }}
                    </small>
                </div>

                <!-- Estado -->
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-check-circle"></i> Estado:
                    </label>
                    <div class="flex align-items-center">
                        <InputSwitch v-model="estado" :disabled="loading" />
                        <span class="ml-2">{{ estado ? 'Activo' : 'Inactivo' }}</span>
                    </div>
                </div>

                <Button icon="pi pi-check" label="Actualizar Usuario" class="submit-button" type="submit" :disabled="loading" />
            </form>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useVuelidate } from '@vuelidate/core';
import { required, numeric, minLength, maxLength } from '@vuelidate/validators';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';
import InputText from 'primevue/inputtext';
import Button from 'primevue/button';
import Dropdown from 'primevue/dropdown';
import InputSwitch from 'primevue/inputswitch';
import { useToast } from 'primevue/usetoast';

const toast = useToast();
const route = useRoute();
const router = useRouter();
const loading = ref(false);

// Datos del usuario
const tipo_identificacion = ref('');
const numero_identificacion = ref('');
const primer_nombre = ref('');
const segundo_nombre = ref('');
const primer_apellido = ref('');
const segundo_apellido = ref('');
const numero_cel = ref('');
const rol = ref(1);
const estado = ref(true);

// Opciones para dropdowns
const tiposIdentificacion = ref([
    { label: 'Cédula', value: 'CC' },
    { label: 'Tarjeta de Identidad', value: 'TI' },
    { label: 'Pasaporte', value: 'PA' },
    { label: 'Cédula Extranjería', value: 'CE' }
]);

const roles = ref([
    { label: 'Estudiante', value: 1 },
    { label: 'Profesor', value: 2 },
]);

// Reglas de validación
const rules = {
    tipo_identificacion: { required },
    numero_identificacion: { required, numeric },
    primer_nombre: { required, minLength: minLength(2), maxLength: maxLength(50) },
    primer_apellido: { required, minLength: minLength(2), maxLength: maxLength(50) },
    numero_cel: { numeric },
    rol: { required }
};

const v$ = useVuelidate(rules, {
    tipo_identificacion,
    numero_identificacion,
    primer_nombre,
    primer_apellido,
    numero_cel,
    rol
});

// Obtener datos del usuario a editar
const fetchUsuario = async () => {
    loading.value = true;
    try {
        const response = await axios.get(`http://localhost:3001/api/usuario/${route.params.id}`);
        const usuario = response.data;
        
        tipo_identificacion.value = usuario.tipo_identificacion;
        numero_identificacion.value = usuario.numero_identificacion;
        primer_nombre.value = usuario.primer_nombre;
        segundo_nombre.value = usuario.segundo_nombre || '';
        primer_apellido.value = usuario.primer_apellido;
        segundo_apellido.value = usuario.segundo_apellido || '';
        numero_cel.value = usuario.numero_cel || '';
        rol.value = usuario.rol;
        estado.value = usuario.estado;
    } catch (error) {
        console.error('Error al obtener el usuario:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo cargar el usuario',
            life: 3000
        });
        router.push('/listaUsuarios');
    } finally {
        loading.value = false;
    }
};

onMounted(fetchUsuario);

// Manejar el envío del formulario
const handleSubmit = async () => {
    const isFormValid = await v$.value.$validate();

    if (!isFormValid) {
        return;
    }

    loading.value = true;
    try {
        const usuarioActualizado = {
            tipo_identificacion: tipo_identificacion.value,
            numero_identificacion: numero_identificacion.value,
            primer_nombre: primer_nombre.value,
            segundo_nombre: segundo_nombre.value,
            primer_apellido: primer_apellido.value,
            segundo_apellido: segundo_apellido.value,
            numero_cel: numero_cel.value,
            rol: rol.value,
            estado: estado.value
        };

        await axios.put(`http://localhost:3001/api/usuario/${route.params.id}`, usuarioActualizado);
        
        toast.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Usuario actualizado correctamente',
            life: 3000
        });
        
        router.push('/listaUsuarios');
    } catch (error) {
        console.error('Error al actualizar el usuario:', error);
        
        let errorMessage = 'Error al actualizar el usuario';
        if (error.response && error.response.status === 409) {
            errorMessage = 'El número de identificación ya existe';
        }

        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: errorMessage,
            life: 3000
        });
    } finally {
        loading.value = false;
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