<template>
  <div class="form-container">
    <div class="form-card">
      <h2 class="form-title">Editar platillo</h2>
      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label class="form-label">
            <i class="pi pi-tag"></i> Nombre:
          </label>
          <InputText 
            v-model="nombre" 
            :class="{ 'is-invalid': v$.nombre.$error }"
            placeholder="Ingrese el nombre" 
            :disabled="loading" 
          />
          <small class="error-message" v-if="v$.nombre.$error">
            {{ v$.nombre.$errors[0].$message }}
          </small>
        </div>

        <div class="form-group">
          <label class="form-label">
            <i class="pi pi-info-circle"></i> Descripción:
          </label>
          <InputText 
            v-model="descripcion"
            :class="{ 'is-invalid': v$.descripcion.$error }" 
            placeholder="Ingrese la descripción" 
            :disabled="loading" 
          />
          <small class="error-message" v-if="v$.descripcion.$error">
            {{ v$.descripcion.$errors[0].$message }}
          </small>
        </div>

        <div class="form-group">
          <label class="form-label">
            <i class="pi pi-list"></i> Categoría:
          </label>
          <InputText 
            v-model="categoria"
            :class="{ 'is-invalid': v$.categoria.$error }" 
            placeholder="Ingrese la categoría" 
            :disabled="loading" 
          />
          <small class="error-message" v-if="v$.categoria.$error">
            {{ v$.categoria.$errors[0].$message }}
          </small>
        </div>

        <div class="form-group">
          <label class="form-label">
            <i class="pi pi-dollar"></i> Precio:
          </label>
          <InputText 
            v-model="precio"
            :class="{ 'is-invalid': v$.precio.$error }" 
            placeholder="Ingrese el precio" 
            :disabled="loading" 
          />
          <small class="error-message" v-if="v$.precio.$error">
            {{ v$.precio.$errors[0].$message }}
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

const nombre = ref('');
const descripcion = ref('');
const categoria = ref('');
const precio = ref('');
const loading = ref(false);
const route = useRoute();
const router = useRouter();
const platilloId = route.params.id;

const fetchPlatillo = async () => {
  loading.value = true;
  try {
    const response = await axios.get(`http://localhost:3001/api/platillo/${platilloId}`);
    const platillo = response.data;
    nombre.value = platillo.nombre;
    descripcion.value = platillo.descripcion;
    categoria.value = platillo.categoria;
    precio.value = platillo.precio;
  } catch (error) {
    console.error('Error al obtener el platillo:', error);
  } finally {
    loading.value = false;
  }
};

onMounted(fetchPlatillo);

const rules = {
  nombre: { required, minLength: minLength(3), maxLength: maxLength(50) },
  descripcion: { required, minLength: minLength(10), maxLength: maxLength(200) },
  categoria: { required, minLength: minLength(3), maxLength: maxLength(30) },
  precio: { required, numeric },
};

const v$ = useVuelidate(rules, {
  nombre,
  descripcion,
  categoria,
  precio,
});

const handleSubmit = async () => {
  const isFormValid = await v$.value.$validate();

  if (!isFormValid) {
    return;
  }

  try {
    const platilloActualizado = {
      nombre: nombre.value,
      descripcion: descripcion.value,
      categoria: categoria.value,
      precio: precio.value,
    };

    const response = await axios.put(`http://localhost:3001/api/platillo/${platilloId}`, platilloActualizado);
    console.log('Platillo actualizado con éxito:', response.data);

    router.push('/platillo');
  } catch (error) {
    console.error('Error al actualizar el platillo:', error);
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