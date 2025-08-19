const mongoose = require('mongoose');
const ESTADO = require('./enum/state/estado'); 

const reservaSchema = new mongoose.Schema(
    {
        fechaIni: {
            type: Date,
            required: true
        },
        fechaFin: {
            type: Date,
            required: true
        },
        estudiante: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'usuario',
            required: true
        },
        equipo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'equipos',
            required: true
        },
        salon: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'salones'
        },
        estado: {
            type: Number,
            enum: Object.values(ESTADO),
            required: true,
            default: 0 
        }
    },
    {
        versionKey: false,
    }
);
const ModelReserva = mongoose.model("reserva", reservaSchema, "reserva");
module.exports = ModelReserva;