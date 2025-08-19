<template>
    <div class="form-container">
        <div v-if="!datosCargados" class="loading-overlay">
            <ProgressSpinner />
        </div>
        <div class="form-card">
            <h2 class="form-title">Crear nueva reserva</h2>
            <form @submit.prevent="handleSubmit">
                <!-- Selección de Salón -->
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-building"></i> Salón:
                    </label>
                    <Select v-model="reserva.salon" :options="salones" optionLabel="nombre" optionValue="_id"
                        placeholder="Seleccione un salón" :filter="true"
                        :class="{ 'p-invalid': v$.reserva.salon.$error }" @change="cargarEquiposDelSalon" />
                    <small v-if="v$.reserva.salon.$error" class="p-error">
                        {{ v$.reserva.salon.$errors[0].$message }}
                    </small>
                </div>

                <!-- Selección de Equipo -->
                <div class="form-group" v-if="reserva.salon">
                    <label class="form-label">
                        <i class="pi pi-desktop"></i> Equipo:
                    </label>
                    <Dropdown v-model="reserva.equipo" :options="equiposDisponibles" optionLabel="serial"
    optionValue="_id" placeholder="Seleccione un equipo" :filter="true"
    :class="{ 'p-invalid': v$.reserva.equipo.$error }" :disabled="!reserva.salon">

    <!-- Cómo se ve en el menú desplegable -->
    <template #option="slotProps">
        <div class="equipo-option">
            <span>{{ slotProps.option.serial }}</span>
            <br>
            <span class="equipo-name">{{ slotProps.option.nombre }}</span>
            <Tag :value="getEstadoText(slotProps.option.estado)"
                :severity="getEstadoSeverity(slotProps.option.estado)" class="ml-2" />
        </div>
    </template>

    <!-- Cómo se ve el valor seleccionado -->
    <template #value="slotProps">
        <div v-if="slotProps.value">
            <span>{{ getSerialPorId(slotProps.value) }}</span>
            <br>
            <span class="equipo-name">{{ getNombrePorId(slotProps.value) }}</span>
        </div>
        <span v-else class="p-placeholder">Seleccione un equipo</span>
    </template>
</Dropdown>
                    <small v-if="v$.reserva.equipo.$error" class="p-error">
                        {{ v$.reserva.equipo.$errors[0].$message }}
                    </small>
                </div>

                <!-- Fecha de inicio -->
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-calendar"></i> Fecha de inicio:
                    </label>
                    <DatePicker v-model="reserva.fechaIni" showTime hourFormat="24" dateFormat="dd/mm/yy"
                        placeholder="Seleccione fecha y hora de inicio"
                        :class="{ 'p-invalid': v$.reserva.fechaIni.$error }" :minDate="minDate" :maxDate="maxDate" />
                    <small v-if="v$.reserva.fechaIni.$error" class="p-error">
                        {{ v$.reserva.fechaIni.$errors[0].$message }}
                    </small>
                </div>

                <!-- Fecha de fin -->
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-calendar"></i> Fecha de fin:
                    </label>
                    <Calendar v-model="reserva.fechaFin" showTime hourFormat="24" dateFormat="dd/mm/yy"
                        placeholder="Seleccione fecha y hora de fin"
                        :class="{ 'p-invalid': v$.reserva.fechaFin.$error }" :minDate="reserva.fechaIni || minDate"
                        :maxDate="maxDate" @date-select="validarFechas" />
                    <small v-if="v$.reserva.fechaFin.$error" class="p-error">
                        {{ v$.reserva.fechaFin.$errors[0].$message }}
                    </small>
                </div>

                <!-- Estudiante -->
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-user"></i> Estudiante:
                    </label>
                    <Dropdown v-model="reserva.estudiante" :options="estudiantes" optionLabel="nombreCompleto"
                        optionValue="_id" placeholder="Seleccione un estudiante" :filter="true"
                        :class="{ 'p-invalid': v$.reserva.estudiante.$error }">
                        <template #option="slotProps">
                            <div class="student-option">
                                <span>{{ slotProps.option.tipo_identificacion }} - {{
                                    slotProps.option.numero_identificacion }}</span>
                                <br>
                                <span class="student-name">{{ slotProps.option.primer_nombre }} {{
                                    slotProps.option.primer_apellido }}</span>
                            </div>
                        </template>
                    </Dropdown>
                    <small v-if="v$.reserva.estudiante.$error" class="p-error">
                        {{ v$.reserva.estudiante.$errors[0].$message }}
                    </small>
                </div>

                <!-- Estado -->
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-check-circle"></i> Estado:
                    </label>
                    <Dropdown v-model="reserva.estado" :options="estadosReserva" optionLabel="label" optionValue="value"
                        placeholder="Seleccione estado" />
                </div>

                <Button icon="pi pi-check-circle" label="Crear Reserva" class="submit-button" type="submit"
                    :loading="loading" :disabled="loading || !hayEquiposDisponibles" />
            </form>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';
import { useVuelidate } from '@vuelidate/core';
import { required, helpers } from '@vuelidate/validators';
import { useToast } from 'primevue/usetoast';
import { useRouter } from 'vue-router';
import DatePicker from 'primevue/datepicker';
import Select from 'primevue/select';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import ProgressSpinner from 'primevue/progressspinner';
import Dropdown from 'primevue/dropdown';
import Calendar from 'primevue/calendar';

const toast = useToast();
const router = useRouter();
const loading = ref(false);

//Cris
const getSerialPorId = (id) => {
    const equipo = equiposDisponibles.value.find(eq => eq._id === id);
    return equipo ? equipo.serial : '';
};

const getNombrePorId = (id) => {
    const equipo = equiposDisponibles.value.find(eq => eq._id === id);
    return equipo ? equipo.nombre : '';
};


// Datos para el formulario
const reserva = ref({
    fechaIni: null,
    fechaFin: null,
    estudiante: null,
    equipo: null,
    salon: null,
    estado: 0 // Por defecto pendiente
});

// Datos para los dropdowns
const estudiantes = ref([]);
const equiposDisponibles = ref([]);
const salones = ref([]);

// Estados de reserva
const ESTADO = {
    pendiente: 0,
    activo: 1,
    finalizada: 2
};

const estadosReserva = ref([
    { label: 'Pendiente', value: ESTADO.pendiente },
    { label: 'Activo', value: ESTADO.activo },
    { label: 'Finalizada', value: ESTADO.finalizada }
]);

// Estados de equipo
const ESTADO_EQUIPO = {
    eliminado: 0,
    disponible: 1,
    en_uso: 2,
    mantenimiento: 3
};

// Fechas mínima y máxima (hoy y hasta 3 meses adelante)
const minDate = ref(new Date());
const maxDate = ref(new Date());
maxDate.value.setMonth(maxDate.value.getMonth() + 3);

const getEstadoText = (estado) => {
    switch (estado) {
        case ESTADO_EQUIPO.disponible: return 'Disponible';
        case ESTADO_EQUIPO.en_uso: return 'En uso';
        case ESTADO_EQUIPO.mantenimiento: return 'Mantenimiento';
        default: return 'Desconocido';
    }
};

const getEstadoSeverity = (estado) => {
    switch (estado) {
        case ESTADO_EQUIPO.disponible: return 'success';
        case ESTADO_EQUIPO.en_uso: return 'warning';
        case ESTADO_EQUIPO.mantenimiento: return 'danger';
        default: return 'info';
    }
};


const validarFechas = () => {
    const errors = [];
    const ahora = new Date();

    // Validar fecha inicial no anterior a la actual
    if (new Date(reserva.value.fechaIni) < ahora) {
        errors.push('La fecha de inicio no puede ser en el pasado');
    }

    // Validar que fecha final sea posterior a la inicial
    if (new Date(reserva.value.fechaFin) <= new Date(reserva.value.fechaIni)) {
        errors.push('La fecha de finalización debe ser posterior a la de inicio');
    }

    return errors;
};

// Validaciones
const rules = {
    reserva: {
        salon: {
            required: helpers.withMessage('Debe seleccionar un salón', required)
        },
        equipo: {
            required: helpers.withMessage('Debe seleccionar un equipo', required)
        },
        fechaIni: {
            required: helpers.withMessage('La fecha de inicio es requerida', required),
            isFuture: helpers.withMessage(
                'La fecha de inicio debe ser futura',
                value => !value || new Date(value) > new Date()
            ),
            isBefore: helpers.withMessage(
                'La fecha de inicio debe ser anterior a la fecha de fin',
                value => !value || !reserva.value.fechaFin || new Date(value) < new Date(reserva.value.fechaFin)
            )
        },
        fechaFin: {
            required: helpers.withMessage('La fecha de fin es requerida', required),
            isFuture: helpers.withMessage(
                'La fecha de fin debe ser futura',
                value => !value || new Date(value) > new Date()
            ),
            isAfter: helpers.withMessage(
                'La fecha de fin debe ser posterior a la fecha de inicio',
                value => !value || !reserva.value.fechaIni || new Date(value) > new Date(reserva.value.fechaIni)
            )
        },
        estudiante: {
            required: helpers.withMessage('Debe seleccionar un estudiante', required)
        }
    }
};

const v$ = useVuelidate(rules, { reserva });

// Computed para verificar si hay equipos disponibles
const hayEquiposDisponibles = computed(() => {
    return equiposDisponibles.value.length > 0;
});


const datosCargados = ref(false);

// Cargar datos iniciales
onMounted(async () => {
    try {
        loading.value = true;

        // Cargar estudiantes
        const estudiantesRes = await axios.get('http://localhost:3001/api/usuario');
        estudiantes.value = estudiantesRes.data.map(est => ({
            ...est,
            nombreCompleto: `${est.tipo_identificacion} - ${est.numero_identificacion} - ${est.primer_nombre} ${est.primer_apellido}`
        }));
        console.log('Estudiantes cargados:', estudiantes.value); // ← Aquí

        // Cargar salones
        const salonesRes = await axios.get('http://localhost:3001/api/salon');
        salones.value = salonesRes.data;
        console.log('Salones cargados:', salones.value); // ← Aquí

    } catch (error) {
        console.error('Error al cargar datos:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error al cargar datos iniciales',
            life: 3000
        });
    } finally {
        loading.value = false;
        datosCargados.value = true; // Asegurar que se marque la carga como completa
    }
});
// Cargar equipos cuando se selecciona un salón
const cargarEquiposDelSalon = async () => {
    if (!reserva.value.salon) {
        equiposDisponibles.value = [];
        return;
    }

    try {
        loading.value = true;
        reserva.value.equipo = null; // Resetear equipo seleccionado

        const response = await axios.get(`http://localhost:3001/api/equipos/salon/${reserva.value.salon}`);
        equiposDisponibles.value = response.data.filter(
            equipo => equipo.estado === ESTADO_EQUIPO.disponible
        );
        console.log('Equipos disponibles filtrados:', equiposDisponibles.value); // ← Aquí


        if (equiposDisponibles.value.length === 0) {
            toast.add({
                severity: 'warn',
                summary: 'Advertencia',
                detail: 'No hay equipos disponibles en este salón',
                life: 3000
            });
        }
    } catch (error) {
        console.error('Error al cargar equipos:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudieron cargar los equipos del salón',
            life: 3000
        });
    } finally {
        loading.value = false;
    }
};

// Ajustar fecha a hora colombiana (UTC-5)
const ajustarHoraColombiana = (date) => {
    if (!date) return null;
    const d = new Date(date);
    // Ajustar a UTC-5 (Colombia)
    d.setHours(d.getHours() - 5);
    return d.toISOString();
};


// Agregar logs de depuración
console.log('Estudiantes:', estudiantes.value);
console.log('Salones:', salones.value);


// Crear reserva
const handleSubmit = async () => {

    console.log('Datos del formulario al iniciar:', JSON.parse(JSON.stringify(reserva.value)));


    
    // Validación manual de fechas
    const isValid = await v$.value.$validate();
    if (!isValid) return;


    if (!isValid) {
        toast.add({
            severity: 'error',
            summary: 'Error de validación',
            detail: 'Por favor corrija los errores en el formulario',
            life: 3000
        });
        return;
    }


    // 1. Al inicio del método para ver datos iniciales
    console.log('Datos del formulario al iniciar:', JSON.parse(JSON.stringify(reserva.value)));

    const erroresFechas = validarFechas();
    if (erroresFechas.length > 0) {
        console.log('Errores de fechas:', erroresFechas);
        // ... resto del código ...
    }

    // 2. Antes de enviar la petición
    console.log('Datos antes de enviar:', {
        ...reserva.value,
        fechaIniRaw: reserva.value.fechaIni, // Fecha sin ajustar
        fechaFinRaw: reserva.value.fechaFin  // Fecha sin ajustar
    });

    try {
        // 3. Justo antes del axios.post
        console.log('Payload a enviar:', {
            ...reserva.value,
            fechaIni: ajustarHoraColombiana(reserva.value.fechaIni),
            fechaFin: ajustarHoraColombiana(reserva.value.fechaFin),
            estudiante: reserva.value.estudiante,
            equipo: reserva.value.equipo,
            salon: reserva.value.salon
        });


        loading.value = true;

        // Formatear fechas para el backend (ajustando a hora colombiana)
        const payload = {
            ...reserva.value,
            fechaIni: ajustarHoraColombiana(reserva.value.fechaIni),
            fechaFin: ajustarHoraColombiana(reserva.value.fechaFin)
        };


        console.log('Payload enviado:', JSON.stringify(payload, null, 2)); // ← Aquí


        const response = await axios.post('http://localhost:3001/api/reserva', payload);
        console.log('Respuesta del servidor:', response.data); // ← Aquí

        toast.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Reserva creada correctamente',
            life: 3000
        });

        router.push({ name: 'listadoReservas' });

    } catch (error) {
        console.error('Error completo:', error);
        console.log('Error response data:', error.response?.data); let errorMsg = 'Error al crear la reserva';

        if (error.response?.data?.error) {
            errorMsg = error.response.data.error;
        }

        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: errorMsg,
            life: 3000
        });
    } finally {
        loading.value = false;
    }
};
</script>

<style scoped>
/* Estilos (igual que en la versión anterior) */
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

/* Estilos para dropdowns */
.student-option {
    padding: 8px;
}

.student-name {
    font-weight: 600;
    color: #ffffff;
}

.equipo-option {
    padding: 8px;
    display: flex;
    align-items: center;
}

.equipo-name {
    font-weight: 600;
    color: #ffffff;
    margin-right: 8px;
}

/* Estilos para botón */
.submit-button {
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

.submit-button:hover {
    background: linear-gradient(135deg, #0d497b 0%, #00abc8 100%);
    box-shadow: 0 5px 15px rgba(19, 71, 191, 0.3);
}

/* Estilos para errores */
.p-error {
    color: #ef4444;
    font-size: 0.875rem;
    margin-top: 0.25rem;
    display: block;
}

:deep(.p-invalid) {
    border-color: #ef4444 !important;
}

/* Estilos para calendario */
:deep(.p-calendar) {
    width: 100%;
}

:deep(.p-calendar .p-inputtext) {
    width: 100%;
    padding: 12px;
    border: 2px solid #e0e0e0;
    border-radius: 8px;
    font-size: 16px;
    transition: all 0.3s ease;
}

:deep(.p-calendar .p-inputtext:focus) {
    border-color: #00abc8;
    box-shadow: 0 0 0 2px rgba(0, 171, 200, 0.2);
}

/* Estilos para dropdown */
:deep(.p-dropdown) {
    width: 100%;
    padding: 0.5rem;
    border: 2px solid #e0e0e0;
    border-radius: 8px;
    font-size: 16px;
    transition: all 0.3s ease;
}

:deep(.p-dropdown:not(.p-disabled):hover) {
    border-color: #00abc8;
}

:deep(.p-dropdown:not(.p-disabled).p-focus) {
    border-color: #00abc8;
    box-shadow: 0 0 0 2px rgba(0, 171, 200, 0.2);
}

:deep(.p-dropdown-panel) {
    border-radius: 8px;
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
    border: 1px solid #e0e0e0;
}

:deep(.p-dropdown-items-wrapper) {
    border-radius: 8px;
}

:deep(.p-dropdown-item) {
    padding: 0.75rem 1.25rem;
}

.loading-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(255, 255, 255, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
}
</style>