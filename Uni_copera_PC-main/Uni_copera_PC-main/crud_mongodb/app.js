const express = require('express');
const mongoose = require('mongoose');
const dbconnect = require('./config');
const cors = require('cors');
const ModelPlatillo = require('./platilloModel');
const ModelMesa = require('./mesaModel');
const ModelOrden = require("./ordenModel");


const ModelUsuario = require('./usuarioModel');
const ModelSalon = require('./salonModel');
const ModelEquipo = require('./equipo');
const ESTADO_EQUIPO = require('./enum/equipoModel_enum/estadoEquipo');
const ModelReserva = require('./reservaModel');
const ESTADO = require('./enum/state/estado'); 


const app = express();

// Definir una ruta en el router
const router = express.Router();
app.use(cors());


//Rutas CRUD
//GET POST PUT DELETE


//platillo
router.post("/api/platillo", async (req, res) => {
    const body = req.body;
    const respuesta = await ModelPlatillo.create(body)
    res.send(respuesta)
})


router.get("/api/platillo", async (req, res) => {
    const respuesta = await ModelPlatillo.find({})
    res.send(respuesta)
})

router.get("/api/platillo/:id", async (req, res) => {
    const id = req.params.id;
    const respuesta = await ModelPlatillo.findById(id)
    res.send(respuesta)
})



router.put("/api/platillo/:id", async (req, res) => {
    try {
        const body = req.body;
        const id = req.params.id;
        const respuesta = await ModelPlatillo.findByIdAndUpdate(
            id,
            body,
            { new: true }
        );
        if (!respuesta) {
            return res.status(404).json({ message: "Platillo no encontrado" });
        }
        res.json(respuesta);
    } catch (error) {
        res.status(500).json({ message: "Error al actualizar el platillo", error: error.message });
    }
});


router.delete("/api/platillo/:id", async (req, res) => {
    const id = req.params.id;
    const respuesta = await ModelPlatillo.deleteOne({ _id: id });
    res.send(respuesta)
})

//mesa
router.post("/api/mesa", async (req, res) => {
    const body = req.body;
    const respuesta = await ModelMesa.create(body)
    res.send(respuesta)
})


router.get("/api/mesa", async (req, res) => {
    const respuesta = await ModelMesa.find({})
    res.send(respuesta)
})

router.get("/api/mesa/:id", async (req, res) => {
    const id = req.params.id;
    const respuesta = await ModelMesa.findById(id)
    res.send(respuesta)
})

router.put("/api/mesa/:id", async (req, res) => {
    try {
        const body = req.body
        const id = req.params.id
        const respuesta = await ModelMesa.findByIdAndUpdate(id, body, { new: true })
        if (!respuesta) {
            return res.status(404).json({ message: "mesa no encontrada" })
        }
        res.json(respuesta)
    } catch (error) {
        res.status(500).json({ message: "Error al actualizar la mesa", error: error.message })
    }
})


router.delete("/api/mesa/:id", async (req, res) => {
    const id = req.params.id;
    const respuesta = await ModelMesa.deleteOne({ _id: id });
    res.send(respuesta)
})

//ordenes

router.post("/api/orden", async (req, res) => {
    const { platillos, mesa, total } = req.body;

    try {
        const platillosExistentes = await ModelPlatillo.find({ '_id': { $in: platillos } });

        if (platillosExistentes.length !== platillos.length) {
            return res.status(404).json({ message: "Algunos platillos no fueron encontrados" });
        }

        const mesaExistente = await ModelMesa.findById(mesa);

        if (!mesaExistente) {
            return res.status(404).json({ message: "Mesa no encontrada" });
        }

        mesaExistente.disponible = false;
        await mesaExistente.save();

        const ordenCreada = await ModelOrden.create({
            platillo: platillosExistentes.map(p => p._id),
            mesa: mesaExistente._id,
            total,
            estado: "preparando"
        });

        const ordenConDetalles = await ModelOrden.findById(ordenCreada._id)
            .populate('platillo')
            .populate('mesa');

        res.send(ordenConDetalles);
    } catch (error) {
        res.status(500).json({ message: "Error al crear la orden", error: error.message });
    }
});



router.get("/api/orden", async (req, res) => {
    try {
        const ordenes = await ModelOrden.find({})
            .populate({
                path: 'platillo',
                model: 'platillo'
            })
            .populate({
                path: 'mesa',
                model: 'mesa'
            });

        res.send(ordenes);
    } catch (error) {
        res.status(500).json({ message: "Error al obtener las ordenes", error: error.message });
    }
});


router.get("/api/orden/:id", async (req, res) => {
    const id = req.params.id;
    try {
        const orden = await ModelOrden.findById(id)
            .populate({
                path: 'platillo',
                model: 'platillo'
            })
            .populate({
                path: 'mesa',
                model: 'mesa'
            });

        if (!orden) {
            return res.status(404).json({ message: "Orden no encontrada" });
        }

        res.send(orden);
    } catch (error) {
        res.status(500).json({ message: "Error al obtener la orden", error: error.message });
    }
});



router.put("/api/orden/:id", async (req, res) => {
    const body = req.body;
    const id = req.params.id;

    try {
        const respuesta = await ModelOrden.findOneAndUpdate(
            { _id: id },
            body,
            { new: true }
        );

        if (!respuesta) {
            return res.status(404).send({ message: "Orden no encontrada" });
        }

        res.send(respuesta);
    } catch (error) {
        console.error("Error al actualizar la orden:", error);
        res.status(500).send({ message: "Error interno del servidor" });
    }
});


router.delete("/api/orden/:id", async (req, res) => {
    const id = req.params.id;
    const respuesta = await ModelOrden.deleteOne({ _id: id });
    res.send(respuesta)
})




// USUARIOS:
router.post("/api/usuario", async (req, res) => {
    try {
        // Validación básica
        if (!req.body.primer_nombre || !req.body.primer_apellido || !req.body.numero_identificacion) {
            return res.status(400).json({
                error: 'Faltan campos obligatorios'
            });
        }

        const nuevoUsuario = {
            tipo_identificacion: req.body.tipo_identificacion,
            numero_identificacion: req.body.numero_identificacion,
            primer_nombre: req.body.primer_nombre,
            segundo_nombre: req.body.segundo_nombre || '',
            primer_apellido: req.body.primer_apellido,
            segundo_apellido: req.body.segundo_apellido || '',
            numero_cel: req.body.numero_cel || null,
            rol: req.body.rol || 1, // Valor por defecto
            estado: req.body.estado !== undefined ? req.body.estado : true // Default true
        };

        const usuarioCreado = await ModelUsuario.create(nuevoUsuario);

        res.status(201).json({
            success: true,
            data: usuarioCreado,
            message: 'Usuario creado exitosamente'
        });

    } catch (error) {
        console.error('Error al crear usuario:', error);

        // Manejo específico de errores de MongoDB
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                error: 'Error de validación',
                details: error.message
            });
        }

        if (error.code === 11000) { // Error de duplicado
            return res.status(409).json({
                error: 'El número de identificación ya existe'
            });
        }

        res.status(500).json({
            error: 'Error interno del servidor al crear usuario'
        });
    }
});

router.get("/api/usuario", async (req, res) => {
    const respuesta = await ModelUsuario.find({})
    res.send(respuesta)
})

router.get("/api/usuario/:id", async (req, res) => {
    const id = req.params.id;
    const respuesta = await ModelUsuario.findById(id)
    res.send(respuesta)
})



router.put("/api/usuario/:id", async (req, res) => {
    try {
        const body = req.body;
        const id = req.params.id;
        const respuesta = await ModelUsuario.findByIdAndUpdate(
            id,
            body,
            { new: true }
        );
        if (!respuesta) {
            return res.status(404).json({ message: "usuario no encontrado" });
        }
        res.json(respuesta);
    } catch (error) {
        res.status(500).json({ message: "Error al actualizar el usuario", error: error.message });
    }
});


router.delete("/api/usuario/:id", async (req, res) => {
    const id = req.params.id;
    const respuesta = await ModelUsuario.deleteOne({ _id: id });
    res.send(respuesta)
})


//ENDPOINTS SALONES
router.get("/api/salon", async (req, res) => {
    try {
        const respuesta = await ModelSalon.find({})
            .populate({
                path: 'equipos', // Nombre del campo en el esquema que contiene la referencia
                model: 'equipos'  // Nombre del modelo relacionado (asegúrate de que sea correcto)
            });
        res.send(respuesta);
    } catch (error) {
        res.status(500).json({ message: "Error al obtener los salones", error: error.message });
    }
});

router.post("/api/salon", async (req, res) => {
    try {
        // Validación de campos obligatorios
        if (!req.body.nombre) {
            return res.status(400).json({ error: 'El nombre del salón es requerido' });
        }
        if (!req.body.ubicacion) {
            return res.status(400).json({ error: 'La ubicación del salón es requerida' });
        }
        if (!req.body.equipos || !Array.isArray(req.body.equipos)) {
            return res.status(400).json({ error: 'Equipos debe ser un array de IDs' });
        }

        // Validar cada ID de equipo
        const equiposInvalidos = req.body.equipos.filter(
            id => !mongoose.Types.ObjectId.isValid(id)
        );

        if (equiposInvalidos.length > 0) {
            return res.status(400).json({
                error: 'Algunos IDs de equipos no son válidos',
                idsInvalidos: equiposInvalidos
            });
        }

        // Verificar que los equipos existan y estén disponibles
        const equiposDisponibles = await ModelEquipo.find({
            _id: { $in: req.body.equipos },
            estado: { $ne: ESTADO_EQUIPO.eliminado }, // No eliminados
            salon: { $exists: false } // No asignados a ningún salón
        });

        if (equiposDisponibles.length !== req.body.equipos.length) {
            const equiposNoDisponibles = req.body.equipos.filter(
                id => !equiposDisponibles.some(e => e._id.equals(id))
            );

            return res.status(400).json({
                error: 'Algunos equipos no están disponibles o ya están asignados',
                equiposNoDisponibles
            });
        }

        // Crear el nuevo salón
        const nuevoSalon = {
            nombre: req.body.nombre,
            ubicacion: req.body.ubicacion,
            equipos: req.body.equipos,
            estado: req.body.estado || 1 // Valor por defecto 1 (activo)
        };

        const salonCreado = await ModelSalon.create(nuevoSalon);

        // Actualizar los equipos para asignarlos al salón
        await ModelEquipo.updateMany(
            { _id: { $in: req.body.equipos } },
            { $set: { salon: salonCreado._id } }
        );

        res.status(201).json({
            success: true,
            data: salonCreado,
            message: 'Salón creado exitosamente'
        });

    } catch (error) {
        console.error('Error al crear salón:', error);

        if (error.name === 'ValidationError') {
            return res.status(400).json({
                error: 'Error de validación',
                details: error.message
            });
        }

        if (error.code === 11000) {
            return res.status(409).json({
                error: 'El salón ya existe',
                details: error.keyValue
            });
        }

        res.status(500).json({
            error: 'Error interno del servidor al crear salón',
            details: error.message
        });
    }
});


// DELETE /api/salon/:id
router.delete("/api/salon/:id", async (req, res) => {
    try {
        const salonId = req.params.id;

        // Validar ID
        if (!mongoose.Types.ObjectId.isValid(salonId)) {
            return res.status(400).json({ message: "ID de salón no válido" });
        }

        // Verificar que el salón exista
        const salon = await ModelSalon.findById(salonId);
        if (!salon) {
            return res.status(404).json({ message: "Salón no encontrado" });
        }

        // ✅ Paso 1: Desvincular los equipos de este salón
        await ModelEquipo.updateMany(
            { salon: salon._id },
            { $unset: { salon: "" } } // Elimina el campo salon
        );

        // ✅ Paso 2: Eliminar el salón
        await ModelSalon.findByIdAndDelete(salonId);

        res.status(200).json({ message: "Salón eliminado y equipos desvinculados correctamente" });

    } catch (error) {
        console.error("Error al eliminar el salón:", error);
        res.status(500).json({
            message: "Error interno al eliminar el salón",
            error: error.message
        });
    }
});


// PUT /api/equipos/:id/quitar-salon
// router.put("/api/equipos/:id/quitar-salon", async (req, res) => {
//     try {
//         const equipoId = req.params.id;

//         // Verifica que sea un ID válido
//         if (!mongoose.Types.ObjectId.isValid(equipoId)) {
//             return res.status(400).json({ message: "ID de equipo no válido" });
//         }

//         // Actualiza el campo `salon` a null
//         const equipoActualizado = await ModelEquipo.findByIdAndUpdate(
//             equipoId,
//             { $unset: { salon: "" } },
//             { new: true }
//         );

//         if (!equipoActualizado) {
//             return res.status(404).json({ message: "Equipo no encontrado" });
//         }

//         res.status(200).json({
//             message: "Equipo desasociado del salón correctamente",
//             data: equipoActualizado
//         });

//     } catch (error) {
//         console.error("Error al quitar salón del equipo:", error);
//         res.status(500).json({ message: "Error interno", error: error.message });
//     }
// });


// PUT /api/equipos/:id/quitar-salon
router.put("/api/equipos/:id/quitar-salon", async (req, res) => {
    try {
        const equipoId = req.params.id;

        // Validar ID
        if (!mongoose.Types.ObjectId.isValid(equipoId)) {
            return res.status(400).json({ message: "ID de equipo no válido" });
        }

        // Buscar el equipo actual
        const equipo = await ModelEquipo.findById(equipoId);
        if (!equipo) {
            return res.status(404).json({ message: "Equipo no encontrado" });
        }

        const salonId = equipo.salon;

        // 1. Quitar la referencia al salón en el equipo
        await ModelEquipo.findByIdAndUpdate(
            equipoId,
            { $unset: { salon: "" } },
            { new: true }
        );

        // 2. Eliminar el ID del equipo en el array de `equipos` del salón
        if (salonId) {
            await ModelSalon.findByIdAndUpdate(
                salonId,
                { $pull: { equipos: equipoId } }
            );
        }

        res.status(200).json({
            message: "Equipo desasociado del salón correctamente"
        });

    } catch (error) {
        console.error("Error al quitar salón del equipo:", error);
        res.status(500).json({ message: "Error interno", error: error.message });
    }
});





// PUT /api/salon/:id
router.put("/api/salon/:id", async (req, res) => {
    try {
        const salonId = req.params.id;

        // Validar ID
        if (!mongoose.Types.ObjectId.isValid(salonId)) {
            return res.status(400).json({ error: "ID de salón no válido" });
        }

        const { nombre, ubicacion, equipos, estado } = req.body;

        // Validar campos básicos
        if (!nombre || !ubicacion || !Array.isArray(equipos)) {
            return res.status(400).json({ error: "Datos incompletos o inválidos" });
        }

        // 1. Buscar el salón actual
        const salon = await ModelSalon.findById(salonId);
        if (!salon) {
            return res.status(404).json({ error: "Salón no encontrado" });
        }

        // 2. Obtener todos los equipos actualmente asignados a este salón
        const equiposAsignadosAntes = salon.equipos.map(id => id.toString());
        const equiposNuevos = equipos;

        // 3. Calcular diferencia: equipos eliminados y nuevos
        const equiposRemovidos = equiposAsignadosAntes.filter(id => !equiposNuevos.includes(id));
        const equiposAgregados = equiposNuevos.filter(id => !equiposAsignadosAntes.includes(id));

        // 4. Desasignar los que ya no están
        await ModelEquipo.updateMany(
            { _id: { $in: equiposRemovidos } },
            { $unset: { salon: "" } }
        );

        // 5. Asignar los nuevos equipos a este salón
        await ModelEquipo.updateMany(
            { _id: { $in: equiposAgregados } },
            { $set: { salon: salonId } }
        );

        // 6. Actualizar el salón
        salon.nombre = nombre;
        salon.ubicacion = ubicacion;
        salon.estado = estado;
        salon.equipos = equiposNuevos;

        await salon.save();

        res.status(200).json({
            message: "Salón actualizado correctamente",
            data: salon
        });

    } catch (error) {
        console.error("Error al actualizar salón:", error);
        res.status(500).json({ error: "Error interno al actualizar salón", details: error.message });
    }
});





//ENDPOINTS PARA EQUIPOS

router.get("/api/equipos/disponibles", async (req, res) => {
    try {
        const equipos = await ModelEquipo.find({
            estado: { $ne: ESTADO_EQUIPO.eliminado }, // No eliminados
            salon: { $exists: false } // No asignados a ningún salón
        }).select('nombre perifericos serial estado');

        res.json(equipos);
    } catch (error) {
        res.status(500).json({
            message: "Error al obtener los equipos disponibles",
            error: error.message
        });
    }
});


// Endpoints para equipos
router.get("/api/equipos", async (req, res) => {
    try {
        const equipos = await ModelEquipo.find({})
            .populate({
                path: 'salon',
                model: 'salones',
                select: 'nombre ubicacion'
            });
        res.json(equipos);
    } catch (error) {
        res.status(500).json({
            message: "Error al obtener los equipos",
            error: error.message
        });
    }
});

router.get("/api/salon/:id", async (req, res) => {
    try {
        const salon = await ModelSalon.findById(req.params.id)
            .populate({
                path: 'equipos',
                model: 'equipos'
            });

        if (!salon) {
            return res.status(404).json({ message: "Salón no encontrado" });
        }

        res.json(salon);
    } catch (error) {
        res.status(500).json({
            message: "Error al obtener el salón",
            error: error.message
        });
    }
});






// En app.js
router.post("/api/equipos", async (req, res) => {
    try {
        // Validación básica
        if (!req.body.nombre) {
            return res.status(400).json({ error: 'El nombre del equipo es requerido' });
        }

        if (!req.body.estado || !Object.values(ESTADO_EQUIPO).includes(req.body.estado)) {
            return res.status(400).json({ error: 'Estado no válido' });
        }

        // Si se asigna a un salón, verificar que exista
        if (req.body.salon) {
            const salonExists = await ModelSalon.exists({ _id: req.body.salon });
            if (!salonExists) {
                return res.status(400).json({ error: 'El salón especificado no existe' });
            }
        }

        const nuevoEquipo = {
            nombre: req.body.nombre,
            perifericos: req.body.perifericos,
            serial: req.body.serial,
            estado: req.body.estado,
            salon: req.body.salon || undefined
        };

        const equipoCreado = await ModelEquipo.create(nuevoEquipo);

        res.status(201).json({
            success: true,
            data: equipoCreado,
            message: 'Equipo creado exitosamente'
        });

    } catch (error) {
        console.error('Error al crear equipo:', error);

        if (error.name === 'ValidationError') {
            return res.status(400).json({
                error: 'Error de validación',
                details: error.message
            });
        }

        if (error.code === 11000) {
            return res.status(409).json({
                error: 'El equipo ya existe',
                details: error.keyValue
            });
        }

        res.status(500).json({
            error: 'Error interno del servidor al crear equipo',
            details: error.message
        });
    }
});

//Cris

router.get("/api/equipos/:id", async (req, res) => {
    try {
        const equipo = await ModelEquipo.findById(req.params.id).populate({
            path: 'salon',
            model: 'salones',
            select: 'nombre ubicacion'
        });

        if (!equipo) {
            return res.status(404).json({ error: 'Equipo no encontrado' });
        }

        res.json(equipo);
    } catch (error) {
        res.status(500).json({
            error: 'Error al obtener el equipo',
            details: error.message
        });
    }
});


router.delete("/api/equipos/:id", async (req, res) => {
    try {
        const equipoEliminado = await ModelEquipo.findByIdAndDelete(req.params.id);
        if (!equipoEliminado) {
            return res.status(404).json({ error: "Equipo no encontrado" });
        }
        res.json({
            success: true,
            message: `Equipo "${equipoEliminado.nombre}" eliminado correctamente`
        });
    } catch (error) {
        res.status(500).json({
            error: "Error al eliminar el equipo",
            details: error.message
        });
    }
});

//

router.put("/api/equipos/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const data = req.body;

        // Validación básica
        if (!data.nombre) {
            return res.status(400).json({ error: 'El nombre del equipo es requerido' });
        }

        const equipoActualizado = await ModelEquipo.findByIdAndUpdate(
            id,
            {
                nombre: data.nombre,
                perifericos: data.perifericos,
                serial: data.serial,
                estado: data.estado,
                salon: data.salon || null
            },
            { new: true, runValidators: true }
        );

        if (!equipoActualizado) {
            return res.status(404).json({ error: 'Equipo no encontrado' });
        }

        res.json({
            success: true,
            data: equipoActualizado,
            message: 'Equipo actualizado correctamente'
        });
    } catch (error) {
        console.error('Error al actualizar equipo:', error);
        res.status(500).json({
            error: 'Error interno del servidor',
            details: error.message
        });
    }
});



router.put("/api/equipos/:id/estado", async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body;

        if (!Object.values(ESTADO_EQUIPO).includes(estado)) {
            return res.status(400).json({ error: 'Estado no válido' });
        }

        const equipoActualizado = await ModelEquipo.findByIdAndUpdate(
            id,
            { estado },
            { new: true }
        );

        if (!equipoActualizado) {
            return res.status(404).json({ error: 'Equipo no encontrado' });
        }

        res.json({
            success: true,
            data: equipoActualizado,
            message: 'Estado del equipo actualizado'
        });
    } catch (error) {
        res.status(500).json({
            error: 'Error al actualizar el equipo',
            details: error.message
        });
    }
});


router.get("/api/equipos/salon/:salonId", async (req, res) => {
    try {
        const equipos = await ModelEquipo.find({
            salon: req.params.salonId,
            estado: { $ne: ESTADO_EQUIPO.eliminado }
        }).populate({
            path: 'salon',
            model: 'salones',
            select: 'nombre ubicacion'
        });

        res.json(equipos);
    } catch (error) {
        res.status(500).json({
            message: "Error al obtener los equipos del salón",
            error: error.message
        });
    }
});


// ENDPOINTS PARA RESERVAS
router.get("/api/reserva", async (req, res) => {
    try {
        const reservas = await ModelReserva.find({})
            .populate({
                path: 'estudiante',
                model: 'usuario',
                select: 'tipo_identificacion numero_identificacion primer_nombre primer_apellido'
            })
            .populate({
                path: 'equipo',
                model: 'equipos',
                select: 'serial nombre'
            })
            .populate({
                path: 'salon',
                model: 'salones',
                select: 'nombre'
            });
            
        res.json(reservas);
    } catch (error) {
        res.status(500).json({ 
            message: "Error al obtener las reservas", 
            error: error.message 
        });
    }
});

router.post("/api/reserva", async (req, res) => {
    try {
        // Validación básica
        if (!req.body.fechaIni || !req.body.fechaFin) {
            return res.status(400).json({ error: 'Las fechas de inicio y fin son requeridas' });
        }

        if (!req.body.estudiante || !mongoose.Types.ObjectId.isValid(req.body.estudiante)) {
            return res.status(400).json({ error: 'Estudiante no válido' });
        }

        if (!req.body.equipo || !mongoose.Types.ObjectId.isValid(req.body.equipo)) {
            return res.status(400).json({ error: 'Equipo no válido' });
        }

        // Verificar que el estudiante existe
        const estudianteExists = await ModelUsuario.exists({ _id: req.body.estudiante });
        if (!estudianteExists) {
            return res.status(400).json({ error: 'El estudiante especificado no existe' });
        }

        // Verificar que el equipo existe
        const equipoExists = await ModelEquipo.exists({ _id: req.body.equipo });
        if (!equipoExists) {
            return res.status(400).json({ error: 'El equipo especificado no existe' });
        }

        const nuevaReserva = {
            fechaIni: new Date(req.body.fechaIni),
            fechaFin: new Date(req.body.fechaFin),
            estudiante: req.body.estudiante,
            equipo: req.body.equipo,
            salon: req.body.salon,
            estado: req.body.estado || ESTADO.pendiente
        };

        const reservaCreada = await ModelReserva.create(nuevaReserva);

        res.status(201).json({
            success: true,
            data: reservaCreada,
            message: 'Reserva creada exitosamente'
        });

    } catch (error) {
        console.error('Error al crear reserva:', error);
        res.status(500).json({ 
            error: 'Error interno del servidor al crear reserva',
            details: error.message 
        });
    }
});

router.delete("/api/reserva/:id", async (req, res) => {
    try {
        const reserva = await ModelReserva.findByIdAndDelete(req.params.id);
        if (!reserva) {
            return res.status(404).json({ message: "Reserva no encontrada" });
        }
        res.json({ message: "Reserva eliminada correctamente" });
    } catch (error) {
        res.status(500).json({ 
            message: "Error al eliminar la reserva", 
            error: error.message 
        });
    }
});

// Endpoint para obtener una reserva por ID
router.get("/api/reserva/:id", async (req, res) => {
    try {
        const id = req.params.id;

        const reserva = await ModelReserva.findById(id)
            .populate('equipo')
            .populate('salon')
            .populate('estudiante');

        if (!reserva) {
            return res.status(404).json({ error: "Reserva no encontrada" });
        }

        res.json(reserva);
    } catch (error) {
        console.error("Error al obtener la reserva:", error);
        res.status(500).json({ error: "Error del servidor" });
    }
});

// Endpoint para actualizar una reserva por ID
router.put("/api/reserva/:id", async (req, res) => {
    try {
        const id = req.params.id;
        const data = req.body;

        // Puedes ajustar aquí si quieres validar campos específicos
        const reservaActualizada = await ModelReserva.findByIdAndUpdate(
            id,
            data,
            { new: true } // para que devuelva la reserva ya actualizada
        );

        if (!reservaActualizada) {
            return res.status(404).json({ message: "Reserva no encontrada" });
        }

        res.json({
            success: true,
            message: "Reserva actualizada exitosamente",
            data: reservaActualizada
        });

    } catch (error) {
        console.error("Error al actualizar la reserva:", error);
        res.status(500).json({
            message: "Error al actualizar la reserva",
            error: error.message
        });
    }
});


router.get("/", (req, res) => {
    res.send("el metodo get");
});


app.use(express.json());
app.use(router);

app.listen(3001, () => {
    console.log("el servidor esta en el puerto 3001");
});



dbconnect();



