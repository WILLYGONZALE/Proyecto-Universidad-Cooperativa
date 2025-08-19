<template>
    <div>
        <Toast />

        <div class="header-section">
            <h1 class="title">Usuarios</h1>
            <router-link to="/crearUsuario">
                <Button icon="pi pi-plus-circle" style="background-color: #0d497b;" label="Crear usuario"
                    class="create-button" />
            </router-link>
        </div>

        <br>
        <br>
        <ConfirmDialog />
        <div class="card">
            <DataTable :value="usuarios" stripedRows tableStyle="min-width: 50rem">
                <Column field="tipo_identificacion" header="Tipo ID"></Column>
                <Column field="numero_identificacion" header="Número ID"></Column>
                <Column header="Nombre Completo">
                    <template #body="{ data }">
                        {{ data.primer_nombre }}
                        {{ data.segundo_nombre || '' }}
                        {{ data.primer_apellido }}
                        {{ data.segundo_apellido || '' }}
                    </template>
                </Column>
                <Column field="numero_cel" header="Teléfono"></Column>
                <Column header="Rol">
                    <template #body="{ data }">
                        {{ obtenerNombreRol(data.rol) }}
                    </template>
                </Column>
                <Column header="Estado">
                    <template #body="{ data }">
                        <Tag :value="data.estado ? 'Activo' : 'Inactivo'"
                            :severity="data.estado ? 'success' : 'danger'" />
                        <Button icon="pi pi-sync" @click="cambiarEstado(data)" class="p-button-text ml-2"
                            v-tooltip="'Cambiar estado'" />
                    </template>
                </Column>
                <Column header="Acciones">
                    <template #body="{ data }">
                        <router-link :to="`/editarUsuario/${data._id}`">
                            <Button icon="pi pi-pencil" severity="info" variant="text" raised rounded
                                aria-label="Edit" />
                        </router-link>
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
import Tag from 'primevue/tag';
import { useConfirm } from "primevue/useconfirm";
import ConfirmDialog from 'primevue/confirmdialog';
import { useToast } from 'primevue/usetoast';
import Toast from 'primevue/toast';

const usuarios = ref([]);
const confirm = useConfirm();
const toast = useToast();

// Mapeo de roles numéricos a nombres
const roles = {
    1: 'Profesor',
    2: 'Estudiante'
};

const obtenerNombreRol = (rolNum) => {
    return roles[rolNum] || 'Desconocido';
};

const fetchUsuarios = async () => {
    try {
        const response = await axios.get('http://localhost:3001/api/usuario');
        usuarios.value = response.data;
    } catch (error) {
        console.error('Error al obtener los usuarios:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudieron cargar los usuarios',
            life: 3000
        });
    }
};

onMounted(fetchUsuarios);

const confirmarEliminacion = (usuario) => {
    confirm.require({
        message: `¿Está seguro de que desea eliminar al usuario ${usuario.primer_nombre} ${usuario.primer_apellido}?`,
        header: 'Confirmar Eliminación',
        icon: 'pi pi-exclamation-triangle',
        accept: async () => {
            try {
                await axios.delete(`http://localhost:3001/api/usuario/${usuario._id}`);
                usuarios.value = usuarios.value.filter(u => u._id !== usuario._id);
                toast.add({
                    severity: 'success',
                    summary: 'Eliminado',
                    detail: 'Usuario eliminado',
                    life: 3000
                });
            } catch (error) {
                console.error('Error al eliminar el usuario:', error);
                toast.add({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'No se pudo eliminar el usuario',
                    life: 3000
                });
            }
        }
    });
};

const cambiarEstado = async (usuario) => {
    try {
        const nuevoEstado = !usuario.estado;
        await axios.put(`http://localhost:3001/api/usuario/${usuario._id}`, {
            estado: nuevoEstado
        });

        // Actualizar el estado localmente
        usuario.estado = nuevoEstado;

        toast.add({
            severity: 'success',
            summary: 'Actualizado',
            detail: `Estado del usuario actualizado a ${nuevoEstado ? 'Activo' : 'Inactivo'}`,
            life: 3000
        });

    } catch (error) {
        console.error('Error al actualizar el estado del usuario:', error);
        toast.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo actualizar el estado del usuario',
            life: 3000
        });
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

.ml-2 {
    margin-left: 0.5rem;
}
</style>