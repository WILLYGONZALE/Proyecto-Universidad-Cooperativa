import { createRouter, createWebHistory } from "vue-router"


/// haca todas las vitas de la uni xd:
const listadoReservas = () => import("../components/reservas/listadoReservas.vue")
const crearReserva = () => import("../components/reservas/crearReserva.vue")
const editarReserva = () => import("../components/reservas/editarReserva.vue")


const listaUsuarios = () => import("../components/usuarios/listaUsuarios.vue")
const crearUsuario = () => import("../components/usuarios/crearUsuario.vue")
const editarUsuario = () => import("../components/usuarios/editarUsuario.vue")



const listadoSalones = () => import("../components/salones/listadoSalones.vue")
const verSalon = () => import("../components/salones/verSalon.vue")
const nuevoSalon = () => import("../components/salones/crearSalon.vue")
const editarSalon = () => import("../components/salones/editarSalon.vue")


const listadoEquipos = () => import("../components/equipos/listadoEquipos.vue")
const nuevoEquipo = () => import("../components/equipos/crearEquipo.vue")
const editarEquipo = () => import("../components/equipos/editarEquipo.vue")





const routes = [
    {
        path: "/",
        redirect: "/listadoReservas",
    },
    {
        path: "/listadoReservas",
        name: "listadoReservas",
        component: listadoReservas,
    },
    {
        path: "/crearReserva",
        name: "crearReserva",
        component: crearReserva,
    },
    {
        path: "/editarReserva/:id",
        name: "editarReserva",
        component: editarReserva,
    },
    {
        path: "/listaUsuarios",
        name: "listaUsuarios",
        component: listaUsuarios,
    },
    {
        path: "/crearUsuario",
        name: "crearUsuario",
        component: crearUsuario,
    },
    {
        path: "/editarUsuario/:id",
        name: "editarUsuario",
        component: editarUsuario,
    },
    {
        path: "/listadoSalones",
        name: "listadoSalones",
        component: listadoSalones,
    },
    {
        path: "/verSalon/:id",
        name: "verSalon/:id",
        component: verSalon,
    },
    {
        path: "/nuevoSalon",
        name: "nuevoSalon",
        component: nuevoSalon,
    },
    {
        path: "/editarSalon",
        name: "editarSalon",
        component: editarSalon,
    },
    {
        path: "/listadoEquipos",
        name: "listadoEquipos",
        component: listadoEquipos,
    },
    {
        path: "/nuevoEquipo",
        name: "nuevoEquipo",
        component: nuevoEquipo,
    },
    {
        //CRIS
        path: "/editarEquipo/:id",
        name: "editarEquipo",
        component: editarEquipo,
        props: true
    },
    {
        path: "/editarSalon/:id",  // <- Agregar parámetro dinámico
        name: "editarSalon",
        component: editarSalon,
    },
    {
        path: "/verSalon/:id",
        name: "verSalon",  // <- Quitar el "/:id" del nombre
        component: verSalon,
    },
]

const router = createRouter({
    history: createWebHistory(),
    routes,
    scrollBehavior(to, from, savedPosition) {
        if (savedPosition) {
            return savedPosition
        } else {
            return { top: 0 }
        }
    },
})

export default router

