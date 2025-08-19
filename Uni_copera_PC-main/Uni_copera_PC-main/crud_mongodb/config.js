const mongoose = require('mongoose');

const dbconnect = async () => {
    try {
        await mongoose.connect("mongodb://localhost:27017/restauranteDB");
        console.log("Conexión exitosa a la base de datos");
    } catch (err) {
        console.error("Error de conexión:", err);
    }
}

module.exports = dbconnect;

