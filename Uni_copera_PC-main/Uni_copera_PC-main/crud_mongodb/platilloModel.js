const mongoose = require('mongoose');
const userSchema = new mongoose.Schema(

{
    nombre: {
        type: String
    },
    descripcion: {
        type: String
    },
    categoria: {
        type: String
    },
    precio: {
        type: Number
    }
},       
{
    versionKey: false,
}

)

const ModelPlatillo = mongoose.model("platillo", userSchema);
module.exports = ModelPlatillo;


