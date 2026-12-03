import express from 'express'
import pool from '../db.js'

const router = express.Router();

router.post("/", async (req, res) =>{
    const {placa, tipo_vehiculo, id_espacio} = req.body || {};

    //validar la placa
    if(typeof placa !== "string" || !placa.trim()){
        return res.status(400).json({
            mensaje: "la palca es obligatoria"
        })
    }

    const placaVehiculo = placa.trim().toUpperCase();

    //verificar el tip ode vehiculo
    if(placaVehiculo.length > 10){
        return res.status(400).json({
            mensaje: "La palaca no puede superar los 10 caracteres"
        });

        if( tipo_vehiculo !== "automovil" && tipo_vehiculo !== "motocicleta"){
            return res.status(400).json({
                mensaje: "Tipo de vehiculo incorrecto"
            });
        }
    }
    //valdiar espacio
    if(!Number.isInteger(id_espacio) || id_espacio <=0){
        return res.status(400).json({
            mensaje: "Debes seleccioanr un espacio libre"
        })
    }

    let cliente;

    try{
        cliente = await pool.connect();

        //Iniciar transaccion
        await cliente.query("BEGIN");

        //consulñtar y bloquear espacio
        const espacio = await cliente.query(
            'SELECT * FROM espacios WHERE id_espacio = $1 FOR UPDATE',
            [id_espacio]
        );

        if( espacio.rows.length === 0){
            await cliente.query("ROLLBACK");

            return res.status(404).json({
                mensaje:"El espacio no existe"
            });
        }

        if (espacio.rows[0].estado === "ocupado") {
            await cliente.query("ROLLBACK");

            return res.status(409).json({
                mensaje: "El espacio está ocupado"
            });
        }
         // Verificar si el vehículo ya está dentro
        const vehiculo = await cliente.query(
            "SELECT * FROM registros WHERE UPPER(placa) = $1 AND estado = 'activo'",
            [placaVehiculo]
        );

        if (vehiculo.rows.length > 0) {
            await cliente.query("ROLLBACK");

            return res.status(409).json({
                mensaje: "El vehículo ya está dentro del parqueadero"
            });
        }

        // Registrar la entrada
        const resultado = await cliente.query(
            `INSERT INTO registros (placa, tipo_vehiculo, id_espacio) VALUES ($1, $2, $3) RETURNING *`,
            [placaVehiculo, tipo_vehiculo, id_espacio]
        );

        // Cambiar el estado del espacio
        await cliente.query(
            "UPDATE espacios SET estado = 'ocupado' WHERE id_espacio = $1",
            [id_espacio]
        );

        // Confirmar los cambios
        await cliente.query("COMMIT");

        res.status(201).json({
            mensaje: "Entrada registrada correctamente",
            registro: resultado.rows[0]
        });
    } catch (error){
        if (cliente) {
            await cliente.query("ROLLBACK");
        }

        console.error(error);

        if (error.code === "23505") {
            return res.status(409).json({
                mensaje: "La placa o el espacio ya tiene un registro activo"
            });
        }

        res.status(500).json({
            mensaje: "Error al registrar la entrada"
        });

    } finally {
        if (cliente) {
            cliente.release();
        }
    }
})

export default router;