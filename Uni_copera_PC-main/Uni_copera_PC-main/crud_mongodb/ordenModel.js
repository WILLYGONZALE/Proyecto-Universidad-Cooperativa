const mongoose = require('mongoose');

const ordenSchema = new mongoose.Schema({
    platillo: [{
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'platillo', 
        required: true
    }],
    mesa: {
        type: mongoose.Schema.Types.ObjectId,  
        ref: 'mesa',  
        required: true
    },
    fecha: {
        type: Date,
        default: Date.now
    },
    total: {
        type: Number,
        required: true
    },
    estado: {
        type: String,
    }
}, {
    versionKey: false,
});

const ModelOrden = mongoose.model("orden", ordenSchema);
module.exports = ModelOrden;
