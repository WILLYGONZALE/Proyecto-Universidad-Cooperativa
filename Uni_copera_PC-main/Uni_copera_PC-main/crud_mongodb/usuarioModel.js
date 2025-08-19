const mongoose = require('mongoose');
const userSchema = new mongoose.Schema(

{
    tipo_identificacion: {
        type: String
    },
    numero_identificacion: {
        type: Number
    },
    primer_nombre: {
        type: String
    },
    segundo_nombre: {
        type: String
    },
    primer_apellido: {
        type: String
    },
    segundo_apellido: {
        type: String
    },
    numero_cel: {
        type: Number
    },
    rol: {
        type: Number
    },
    estado: {
        type: Boolean
    },
},       
{
    versionKey: false,
}

)

const ModelUsuario = mongoose.model("usuario", userSchema);
module.exports = ModelUsuario;