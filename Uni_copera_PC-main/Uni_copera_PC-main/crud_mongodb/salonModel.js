const mongoose = require('mongoose');
const salonSchema = new mongoose.Schema(
    {
        nombre: {
            type: String
        },
        ubicacion: {
            type: String
        },
        equipos: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'equipos'
        }],
        estado: {
            type: Number
        },
    },
    {
        versionKey: false,
    }
);

const ModelSalon = mongoose.model("salones", salonSchema, "salones");
module.exports = ModelSalon;