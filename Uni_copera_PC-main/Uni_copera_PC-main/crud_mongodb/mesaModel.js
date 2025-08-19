const mongoose = require('mongoose');
const userSchema = new mongoose.Schema(

{
    numero: {
        type: Number
    },
    capacidad: {
        type: Number
    },
    disponible: {
        type: Boolean
    },
    ubicacion: {
        type: String
    }
},       
{
    versionKey: false,
}

)

const ModelMesa = mongoose.model("mesa", userSchema);
module.exports = ModelMesa;