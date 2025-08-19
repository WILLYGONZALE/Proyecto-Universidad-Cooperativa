const mongoose = require('mongoose');
const ESTADO_EQUIPO = require('./enum/equipoModel_enum/estadoEquipo'); 


const equipoSchema = new mongoose.Schema(
    {
        nombre: {
            type: String,
            required: true
        },
        perifericos: {
            type: String
        },
        serial: {
            type: String
        },
        estado: {
            type: Number,
            enum: Object.values(ESTADO_EQUIPO),
            required: true
        },
        salon: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'salones'
        }
    },
    {
        versionKey: false,
    }
);

const ModelEquipo = mongoose.model('equipos', equipoSchema);
module.exports = ModelEquipo;