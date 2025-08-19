<template>
    <div class="form-container">
        <div v-if="!datosCargados" class="loading-overlay">
            <ProgressSpinner />
        </div>
        <div class="form-card">
            <h2 class="form-title">Editar Reserva</h2>
            <form @submit.prevent="handleSubmit">
                <!-- Selección de Salón -->
                <div class="form-group">
                    <label class="form-label">
                        <i class="pi pi-building"></i> Salón:
                    </label>
                    <Dropdown v-model="reserva.salon" :options="salones" optionLabel="nombre" optionValue="_id"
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
                    <Dropdown
  v-model="reserva.equipo"
  :options="equiposDisponibles"
  optionLabel="serial"
  optionValue="_id"
  placeholder="Seleccione un equipo"
  :filter="true"
  :class="{ 'p-invalid': v$.reserva.equipo.$error }"
  :disabled="!reserva.salon"
>
  <!-- Cómo se ven las opciones desplegables -->
  <template #option="slotProps">
    <div class="equipo-option">
      <span>{{ slotProps.option.serial }}</span><br>
      <span class="equipo-name">{{ slotProps.option.nombre }}</span>
      <Tag
        :value="getEstadoText(slotProps.option.estado)"
        :severity="getEstadoSeverity(slotProps.option.estado)"
        class="ml-2"
      />
    </div>
  </template>

  <!-- Cómo se ve el valor seleccionado -->
  <template #value="slotProps">
  <div v-if="slotProps.value" class="equipo-option">

    <span class="equipo-name">
      {{
        equiposDisponibles.find(e => e._id === slotProps.value)?.nombre || ''
      }}
    </span>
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
                    <Calendar v-model="reserva.fechaIni" showTime hourFormat="24" dateFormat="dd/mm/yy"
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
                        placeholder="Seleccione estado" 
                        :class="{ 'p-invalid': v$.reserva.estado.$error }"/>
                    <small v-if="v$.reserva.estado.$error" class="p-error">
                        {{ v$.reserva.estado.$errors[0].$message }}
                    </small>
                </div>

                <div class="button-group">
                    <Button icon="pi pi-check" label="Actualizar Reserva" class="submit-button" type="submit"
                        :loading="loading" :disabled="loading || !hayEquiposDisponibles" />
                    <Button icon="pi pi-times" label="Cancelar" class="p-button-secondary" @click="cancelarEdicion" />
                </div>
            </form>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue';
import axios from 'axios';
import { useVuelidate } from '@vuelidate/core';
import { required, helpers } from '@vuelidate/validators';
import { useToast } from 'primevue/usetoast';
import { useRouter, useRoute } from 'vue-router';
import Calendar from 'primevue/calendar';
import Dropdown from 'primevue/dropdown';
import Button from 'primevue/button';
import Tag from 'primevue/tag';
import ProgressSpinner from 'primevue/progressspinner';

const toast = useToast();
const router = useRouter();
const route = useRoute();
const loading = ref(false);

// Datos para el formulario
const reserva = ref({
    _id: null,
    fechaIni: null,
    fechaFin: null,
    estudiante: null,
    equipo: null,
    salon: null,
    estado: 0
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

// Fechas mínima y máxima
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

    if (new Date(reserva.value.fechaIni) < ahora) {
        errors.push('La fecha de inicio no puede ser en el pasado');
    }

    if (new Date(reserva.value.fechaFin) <= new Date(reserva.value.fechaIni)) {
        errors.push('La fecha de finalización debe ser posterior a la de inicio');
    }

    return errors;
};

// Validaciones
const rules = {
    reserva: {
        salon: { required: helpers.withMessage('Debe seleccionar un salón', required) },
        equipo: { required: helpers.withMessage('Debe seleccionar un equipo', required) },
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
        estudiante: { required: helpers.withMessage('Debe seleccionar un estudiante', required) },
        estado: { required: helpers.withMessage('Debe seleccionar un estado', required) }
    }
};

const v$ = useVuelidate(rules, { reserva });

const hayEquiposDisponibles = computed(() => equiposDisponibles.value.length > 0);
const datosCargados = ref(false);



onMounted(async () => {
    try {
        loading.value = true;
        datosCargados.value = false;

        // Cargar reserva existente
        const reservaRes = await axios.get(`http://localhost:3001/api/reserva/${route.params.id}`);
        const reservaData = reservaRes.data;
        
        // Verificar que los datos necesarios existen
        if (!reservaData) {
            throw new Error('Reserva no encontrada');
        }

        // Formatear fechas correctamente
        reserva.value = {
            _id: reservaData._id,
            fechaIni: new Date(reservaData.fechaIni),
            fechaFin: new Date(reservaData.fechaFin),
            estudiante: reservaData.estudiante?._id,
            equipo: reservaData.equipo?._id,
            salon: reservaData.salon?._id,
            estado: reservaData.estado || ESTADO.pendiente
        };

        // Cargar estudiantes y salones en paralelo
        const [estudiantesRes, salonesRes] = await Promise.all([
            axios.get('http://localhost:3001/api/usuario'),
            axios.get('http://localhost:3001/api/salon')
        ]);

        estudiantes.value = estudiantesRes.data.map(est => ({
            ...est,
            _id: est._id,
            nombreCompleto: `${est.tipo_identificacion} - ${est.numero_identificacion} - ${est.primer_nombre} ${est.primer_apellido}`
        }));

        salones.value = salonesRes.data.map(salon => ({
            _id: salon._id,
            nombre: salon.nombre
        }));

        // Cargar equipos del salón seleccionado si existe
        if (reserva.value.salon) {
            await cargarEquiposDelSalon();
        }

    } catch (error) {
        console.error('Error al cargar datos:', error);
        
        let errorDetail = 'Error al cargar los datos de la reserva';
        if (error.response?.status === 404) {
            errorDetail = 'Reserva no encontrada';
        } else if (error.message) {
            errorDetail = error.message;
        }

        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: errorDetail,
            life: 3000
        });
        
        router.push('/listadoReservas');
    } finally {
        loading.value = false;
        datosCargados.value = true;
    }
});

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


const ajustarHoraColombiana = (date) => {
    if (!date) return null;
    const d = new Date(date);
    d.setHours(d.getHours() - 5);
    return d.toISOString();
};

const handleSubmit = async () => {
    // Validación de fechas
    const erroresFechas = validarFechas();
    if (erroresFechas.length > 0) {
        erroresFechas.forEach(error => {
            toast.add({
                severity: 'error',
                summary: 'Error en fechas',
                detail: error,
                life: 3000
            });
        });
        return;
    }

    // Validación del formulario
    const isValid = await v$.value.$validate();
    if (!isValid) return;

    try {
        loading.value = true;

        // Preparar payload - asegurando formato correcto
        const payload = {
            fechaIni: reserva.value.fechaIni.toISOString(),
            fechaFin: reserva.value.fechaFin.toISOString(),
            estudiante: reserva.value.estudiante,
            equipo: reserva.value.equipo,
            salon: reserva.value.salon,
            estado: reserva.value.estado
        };

        // Enviar solicitud PUT
        const response = await axios.put(
            `http://localhost:3001/api/reserva/${reserva.value._id}`,
            payload,
            {
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        );

        // Mostrar mensaje de éxito
        toast.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Reserva actualizada correctamente',
            life: 3000
        });

        // Redirigir después de 1 segundo para que el usuario vea el mensaje
        setTimeout(() => {
            router.push({ name: 'listadoReservas' });
        }, 1000);

    } catch (error) {
        console.error('Error al actualizar reserva:', error);
        
        let errorMsg = 'Error al actualizar la reserva';
        if (error.response?.data?.error) {
            errorMsg = error.response.data.error;
        } else if (error.response?.data?.message) {
            errorMsg = error.response.data.message;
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

const cancelarEdicion = () => {
    router.go(-1);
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
    color: #333;
}

.equipo-option {
    line-height: 1.3;
    font-size: 0.9rem;
    min-height: 40px;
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

.button-group {
    display: flex;
    gap: 1rem;
    margin-top: 2rem;
}

.submit-button {
    background: linear-gradient(135deg, #00abc8 0%, #0d467b 100%);
}
</style>