<template>
  <div class="form-container">
    <div class="form-card">
      <h2 class="form-title">Agregar una nueva mesa</h2>
      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label class="form-label">
            <i class="pi pi-hashtag"></i> Número:
          </label>
          <InputText 
            v-model="numero" 
            :class="{ 'is-invalid': v$.numero.$error }"
            placeholder="Ingrese el número de mesa" 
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
          />
          <small class="error-message" v-if="v$.capacidad.$error">
            {{ v$.capacidad.$errors[0].$message }}
          </small>
        </div>

        <div class="form-group">
          <label class="form-label">
            <i class="pi pi-map-marker"></i> Ubicación:
          </label>
          <InputText 
            v-model="ubicacion" 
            :class="{ 'is-invalid': v$.ubicacion.$error }"
            placeholder="Ingrese la ubicación" 
          />
          <small class="error-message" v-if="v$.ubicacion.$error">
            {{ v$.ubicacion.$errors[0].$message }}
          </small>
        </div>

        <Button 
          icon="pi pi-plus-circle" 
          label="Crear" 
          class="submit-button" 
          type="submit" 
        />
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useVuelidate } from '@vuelidate/core';
import { required, minLength, maxLength, numeric } from '@vuelidate/validators';
import InputText from 'primevue/inputtext';
import Button from 'primevue/button';
import axios from 'axios';

const numero = ref('');
const capacidad = ref('');
const ubicacion = ref('');

const rules = {
  numero: { 
    required,
    numeric,
    minLength: minLength(1),
    maxLength: maxLength(2)
  },
  capacidad: { 
    required, 
    minLength: minLength(1),
    maxLength: maxLength(1)
  },
  ubicacion: { 
    required, 
    minLength: minLength(6),
    maxLength: maxLength(11)
  },
};

const v$ = useVuelidate(rules, {
  numero,
  capacidad,
  ubicacion
});

const handleSubmit = async () => {
  const isFormValid = await v$.value.$validate();

  if (!isFormValid) {
    return;
  }

  try {
    const nuevaMesa = {
      numero: numero.value,
      capacidad: capacidad.value,
      disponible: true,
      ubicacion: ubicacion.value
    };

    const response = await axios.post('http://localhost:3001/api/mesa', nuevaMesa);
    console.log('Mesa creada con éxito:', response.data);

    numero.value = '';
    capacidad.value = '';
    ubicacion.value = '';
    v$.value.$reset();

  } catch (error) {
    console.error('Error al crear la mesa:', error);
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

@media (max-width: 600px) {
  .form-card {
    padding: 30px;
  }

  .form-title {
    font-size: 24px;
  }
}
</style>

