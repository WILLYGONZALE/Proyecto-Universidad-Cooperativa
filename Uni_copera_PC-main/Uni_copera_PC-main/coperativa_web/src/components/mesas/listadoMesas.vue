<template>
    <div class="mesas-container">
      <Toast />
      <div class="header-section">
        <h1 class="title">Gestión de Mesas</h1>
        <router-link to="/nuevaMesa">
          <Button icon="pi pi-plus-circle" style="background-color: #bf132d;" label="Crear Mesa" class="create-button" />
        </router-link>
      </div>
  
      <div class="filters-section">
        <div class="search-bar">
          <i class="pi pi-search"></i>
          <InputText v-model="searchQuery" placeholder="Buscar por número de mesa..." class="w-full" />
        </div>
        <Dropdown 
          v-model="selectedLocation" 
          :options="locations" 
          optionLabel="label" 
          optionValue="value" 
          placeholder="Ubicación" 
          class="w-full location-dropdown"
          :filter="true" 
          showClear
          filterBy="label"
        />
      </div>
  
      <ConfirmDialog />
      <div class="mesas-grid">
        <div v-for="mesa in filteredMesas" :key="mesa._id" class="mesa-card">
          <div class="mesa-number">{{ mesa.numero }}</div>
          <div class="mesa-details">
            <p><i class="pi pi-users"></i> Capacidad: {{ mesa.capacidad }}</p>
            <p><i class="pi pi-map-marker"></i> Ubicación: {{ mesa.ubicacion }}</p>
            <p :class="{ 'disponible': mesa.disponible, 'no-disponible': !mesa.disponible }">
              <i :class="mesa.disponible ? 'pi pi-check-circle' : 'pi pi-times-circle'"></i>
              {{ mesa.disponible ? 'Disponible' : 'No disponible' }}
            </p>
          </div>
          <div class="actions">
            <router-link :to="`/editarMesa/${mesa._id}`">
              <Button icon="pi pi-pencil" severity="info" variant="text" raised rounded aria-label="Edit" />
            </router-link>
            <Button icon="pi pi-trash" @click="confirmarEliminacion(mesa)" severity="danger" variant="text"
              raised rounded aria-label="Cancel" />
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted, computed } from 'vue';
  import axios from 'axios';
  import Button from 'primevue/button';
  import { useConfirm } from "primevue/useconfirm";
  import ConfirmDialog from 'primevue/confirmdialog';
  import { useToast } from 'primevue/usetoast';
  import Toast from 'primevue/toast';
  import InputText from 'primevue/inputtext';
  import Dropdown from 'primevue/dropdown';
  
  const mesas = ref([]);
  const confirm = useConfirm();
  const toast = useToast();
  const searchQuery = ref('');
  const selectedLocation = ref('');
  
  const locations = [
    { label: 'Todas', value: '' },
    { label: 'Primer Piso', value: 'Primer Piso' },
    { label: 'Segundo Piso', value: 'Segundo Piso' }
  ];
  
  const fetchMesas = async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/mesa');
      mesas.value = response.data;
    } catch (error) {
      console.error('Error al obtener las mesas:', error);
      toast.add({
        severity: 'error',
        summary: 'Error',
        detail: 'No se pudieron cargar las mesas',
        life: 3000
      });
    }
  };
  
  onMounted(fetchMesas);
  
  const filteredMesas = computed(() => {
    return mesas.value.filter(mesa => {
      const matchesSearch = mesa.numero.toString().includes(searchQuery.value);
      const matchesLocation = !selectedLocation.value || mesa.ubicacion === selectedLocation.value;
      return matchesSearch && matchesLocation;
    });
  });
  
  const confirmarEliminacion = (mesa) => {
    confirm.require({
      message: `¿Está seguro de que desea eliminar la mesa número ${mesa.numero}?`,
      header: 'Confirmar Eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => eliminarMesa(mesa),
      reject: () => { }
    });
  };
  
  const eliminarMesa = async (mesa) => {
    try {
      await axios.delete(`http://localhost:3001/api/mesa/${mesa._id}`);
      await fetchMesas();
      toast.add({
        severity: 'success',
        summary: 'Éxito',
        detail: `La mesa número ${mesa.numero} ha sido eliminada correctamente.`,
        life: 5000
      });
    } catch (error) {
      console.error('Error al eliminar la mesa:', error);
      toast.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Hubo un problema al eliminar la mesa',
        life: 3000
      });
    }
  };
  </script>
  
  <style scoped>
  .mesas-container {
    padding: 2rem;
    background-color: #f8f9fa;
  }
  
  .header-section {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
    padding-bottom: 1rem;
    border-bottom: 2px solid #e0e0e0;
  }
  
  .title {
    font-size: 2.5rem;
    font-weight: 700;
    color: #333;
    margin: 0;
    text-shadow: 2px 2px 4px rgba(0,0,0,0.1);
  }
  
  .create-button {
    border: none;
    padding: 0.75rem 1.5rem;
    font-size: 1rem;
    font-weight: 600;
    transition: all 0.3s ease;
  }
  
  .create-button:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0,0,0,0.1);
  }
  
  .filters-section {
    display: flex;
    gap: 1rem;
    margin-bottom: 2rem;
    background-color: white;
    padding: 1rem;
    border-radius: 10px;
    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  }
  
  .search-bar {
    flex: 1;
    position: relative;
  }
  
  .search-bar i {
    position: absolute;
    left: 1rem;
    top: 50%;
    transform: translateY(-50%);
    color: #666;
  }
  
  .search-bar :deep(input) {
    padding-left: 2.5rem;
    border-radius: 25px;
    border: 1px solid #ddd;
    transition: all 0.3s ease;
  }
  
  .search-bar :deep(input:focus) {
    border-color: #bf132d;
    box-shadow: 0 0 0 2px rgba(191, 19, 45, 0.2);
  }
  
  .location-dropdown {
    min-width: 200px;
  }
  
  .location-dropdown :deep(.p-dropdown) {
    border-radius: 25px;
  }
  
  .location-dropdown :deep(.p-dropdown:hover) {
    border-color: #bf132d;
  }
  
  .location-dropdown :deep(.p-dropdown-label) {
    padding-left: 1rem;
  }
  
  .mesas-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 2rem;
  }
  
  .mesa-card {
    background: #ffffff;
    border-radius: 15px;
    padding: 2rem;
    box-shadow: 8px 8px 15px #d1d9e6, -8px -8px 15px #ffffff;
    transition: all 0.3s ease;
    position: relative;
  }
  
  .mesa-card:hover {
    transform: translateY(-5px);
    box-shadow: 12px 12px 20px #d1d9e6, -12px -12px 20px #ffffff;
  }
  
  .mesa-number {
    position: absolute;
    top: -15px;
    left: 50%;
    transform: translateX(-50%);
    background-color: #bf132d;
    color: white;
    font-size: 1.5rem;
    font-weight: bold;
    padding: 0.5rem 1rem;
    border-radius: 25px;
  }
  
  .mesa-details {
    margin-top: 1.5rem;
  }
  
  .mesa-details p {
    margin-bottom: 0.5rem;
    display: flex;
    align-items: center;
  }
  
  .mesa-details i {
    margin-right: 0.5rem;
    font-size: 1.2rem;
  }
  
  .disponible {
    color: #4caf50;
  }
  
  .no-disponible {
    color: #f44336;
  }
  
  .actions {
    display: flex;
    justify-content: center;
    gap: 1rem;
    margin-top: 1rem;
  }
  
  @media (max-width: 768px) {
    .header-section, .filters-section {
      flex-direction: column;
      align-items: stretch;
      gap: 1rem;
    }
  
    .mesas-grid {
      grid-template-columns: 1fr;
    }
  }
  </style>
  
  