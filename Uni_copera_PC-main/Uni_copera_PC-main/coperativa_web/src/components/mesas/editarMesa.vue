<template>
  <div class="form-container">
    <div class="form-card">
      <h2 class="form-title">Editar mesa</h2>
      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label class="form-label">
            <i class="pi pi-hashtag"></i> Número:
          </label>
          <InputText 
            v-model="numero" 
            :class="{ 'is-invalid': v$.numero.$error }"
            placeholder="Ingrese el número" 
            :disabled="loading" 
          />
          <small class="error-message" v-if="v$.numero.$error">
            {{ v$.numero.$errors[0].$message }}
          </small>
        </div>

        <div class="form-group">
          <label class="form-label">
            <i class="pi pi-users"></i> Capacidad:
          </label>
          <InputText 
            v-model="capacidad"
            :class="{ 'is-invalid': v$.capacidad.$error }" 
            placeholder="Ingrese la capacidad" 
            :disabled="loading" 
          />
          <small class="error-message" v-if="v$.capacidad.$error">
            {{ v$.capacidad.$errors[0].$message }}
          </small>
        </div>

        <div class="form-group">
          <label class="form-label">
            <i class="pi pi-check-circle"></i> Disponible:
          </label>
          <div class="checkbox-wrapper">
            <input
              type="checkbox"
              v-model="disponible"
              :disabled="loading"
              id="disponible"
            />
            <label for="disponible" class="checkbox-label">
              Mesa disponible
            </label>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">
            <i class="pi pi-map-marker"></i> Ubicación:
          </label>
          <InputText 
            v-model="ubicacion" 
            :class="{ 'is-invalid': v$.ubicacion.$error }"
            placeholder="Ingrese la ubicación" 
            :disabled="loading" 
          />
          <small class="error-message" v-if="v$.ubicacion.$error">
            {{ v$.ubicacion.$errors[0].$message }}
          </small>
        </div>

        <Button 
          icon="pi pi-check" 
          label="Actualizar" 
          class="submit-button" 
          type="submit" 
          :disabled="loading"
        />
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useVuelidate } from '@vuelidate/core';
import { required, minLength, maxLength, numeric } from '@vuelidate/validators';
import InputText from 'primevue/inputtext';
import Button from 'primevue/button';
import axios from 'axios';
import { useRoute, useRouter } from 'vue-router';

const numero = ref('');
const capacidad = ref('');
const disponible = ref(false); 
const ubicacion = ref('');
const loading = ref(false);
const route = useRoute();
const router = useRouter();
const mesaId = route.params.id;

const fetchMesa = async () => {
  loading.value = true; 
  try {
    const response = await axios.get(`http://localhost:3001/api/mesa/${mesaId}`);
    const mesa = response.data;
    numero.value = mesa.numero;
    capacidad.value = mesa.capacidad;
    disponible.value = mesa.disponible;
    ubicacion.value = mesa.ubicacion;
  } catch (error) {
    console.error('Error al obtener la mesa:', error);
  } finally {
    loading.value = false; 
  }
};

onMounted(fetchMesa);

const rules = {
  numero: { required, numeric },
  capacidad: { required, numeric },
  ubicacion: { required, minLength: minLength(3), maxLength: maxLength(50) }
};

const v$ = useVuelidate(rules, {
  numero,
  capacidad,
  ubicacion,
});

const handleSubmit = async () => {
  const isFormValid = await v$.value.$validate();

  if (!isFormValid) {
    return;
  }

  try {
    const mesaActualizada = {
      numero: numero.value,
      capacidad: capacidad.value,
      disponible: disponible.value,
      ubicacion: ubicacion.value,
    };

    const response = await axios.put(`http://localhost:3001/api/mesa/${mesaId}`, mesaActualizada);
    console.log('Mesa actualizada con éxito:', response.data);

    router.push('/listadoMesas');
  } catch (error) {
    console.error('Error al actualizar la mesa:', error);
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
  transition: all 0.3s ease;
}

.form-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15);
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

.form-label i {
  margin-right: 8px;
  color: #bf132d;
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
  border-color: #bf132d;
  box-shadow: 0 0 0 2px rgba(191, 19, 45, 0.2);
}

:deep(.p-inputtext.is-invalid) {
  border-color: #dc3545;
}

.error-message {
  color: #dc3545;
  font-size: 14px;
  margin-top: 5px;
}

.checkbox-wrapper {
  display: flex;
  align-items: center;
}

.checkbox-wrapper input[type="checkbox"] {
  margin-right: 10px;
}

.checkbox-label {
  font-size: 16px;
  color: #333;
}

:deep(.submit-button) {
  width: 100%;
  padding: 12px;
  background: linear-gradient(135deg, #bf132d 0%, #ff4757 100%);
  border: none;
  border-radius: 8px;
  color: white;
  font-size: 18px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

:deep(.submit-button:hover) {
  background: linear-gradient(135deg, #a11025 0%, #e63946 100%);
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(191, 19, 45, 0.3);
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

