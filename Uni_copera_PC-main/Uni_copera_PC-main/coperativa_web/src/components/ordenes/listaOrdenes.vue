<template>
    <div>
        <Toast />

        <div class="header-section">
            <h1 class="title">Órdenes</h1>
        </div>

        <br>
        <br>
        <ConfirmDialog />
        <div class="card">
            <DataTable :value="ordenes" stripedRows tableStyle="min-width: 50rem">
                <Column header="Platillo">
                    <template #body="{ data }">
                        <span v-for="(platillo, index) in data.platillo" :key="platillo._id">
                            {{ platillo.nombre }}<span v-if="index < data.platillo.length - 1">, </span>
                        </span>
                    </template>
                </Column>
                <Column header="Mesa">
                    <template #body="{ data }">
                        {{ data.mesa.numero }}
                    </template>
                </Column>
                <Column header="Fecha">
                    <template #body="{ data }">
                        {{ new Date(data.fecha).toLocaleDateString() }}
                    </template>
                </Column>
                <Column header="Estado">
                    <template #body="{ data }">
                        <Button v-if="data.estado !== 'Despachado'" :label="data.estado" @click="cambiarEstado(data)"
                            v-tooltip="'Haz click para cambiar el estado'" />
                        <span v-else>Despachado</span>
                    </template>
                </Column>
                <Column header="Total">
                    <template #body="{ data }">
                        ${{ data.total.toFixed(2) }}
                    </template>
                </Column>
                <Column header="Acciones">
                    <template #body="{ data }">
                        <!-- <router-link :to="`/editarOrden/${data._id}`">
                            <Button icon="pi pi-pencil" severity="info" variant="text" raised rounded
                                aria-label="Edit" />
                        </router-link> -->
                        <Button icon="pi pi-trash" @click="confirmarEliminacion(data)" severity="danger" variant="text"
                            raised rounded aria-label="Cancel" />
                    </template>
                </Column>
            </DataTable>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Button from 'primevue/button';
import { useConfirm } from "primevue/useconfirm";
import ConfirmDialog from 'primevue/confirmdialog';
import { useToast } from 'primevue/usetoast';
import Toast from 'primevue/toast';

const ordenes = ref([]);
const confirm = useConfirm();
const toast = useToast();

const fetchOrdenes = async () => {
    try {
        const response = await axios.get('http://localhost:3001/api/orden');
        ordenes.value = response.data.filter(orden => orden.estado !== 'Despachado');
    } catch (error) {
        console.error('Error al obtener las órdenes:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudieron cargar las órdenes',
            life: 3000
        });
    }
};


onMounted(fetchOrdenes);

const confirmarEliminacion = (orden) => {
    confirm.require({
        message: `¿Está seguro de que desea eliminar la orden de la mesa ${orden.mesa.numero}?`,
        header: 'Confirmar Eliminación',
        icon: 'pi pi-exclamation-triangle',
        accept: async () => {
            try {
                await axios.delete(`http://localhost:3001/api/orden/${orden._id}`);
                ordenes.value = ordenes.value.filter(o => o._id !== orden._id);
                toast.add({ severity: 'success', summary: 'Eliminado', detail: 'Orden eliminada', life: 3000 });
            } catch (error) {
                console.error('Error al eliminar la orden:', error);
                toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo eliminar la orden', life: 3000 });
            }
        }
    });
};

const cambiarEstado = async (orden) => {
    try {
        let nuevoEstado;
        switch (orden.estado) {
            case 'Pendiente por recoger':
                nuevoEstado = 'Pendiente por pagar';
                break;
            case 'Pendiente por pagar':
                nuevoEstado = 'Despachado';
                break;
            default:
                nuevoEstado = 'Pendiente por recoger';
        }

        await axios.put(`http://localhost:3001/api/orden/${orden._id}`, { estado: nuevoEstado });
        orden.estado = nuevoEstado;

        toast.add({ severity: 'success', summary: 'Actualizado', detail: `Estado de la orden actualizado a ${nuevoEstado}`, life: 3000 });

        await fetchOrdenes();

    } catch (error) {
        console.error('Error al actualizar el estado de la orden:', error);
        toast.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar el estado de la orden', life: 3000 });
    }
};

</script>

<style scoped>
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
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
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
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}
</style>