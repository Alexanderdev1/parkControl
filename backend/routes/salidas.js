import express from "express";
import pool from "../db.js";

const router = express.Router();

// Buscar un vehículo por su placa
router.get("/:placa", async (req, res) => {
    const placa = req.params.placa.trim().toUpperCase();

    try {
        const resultado = await pool.query(
            `SELECT r.*, e.codigo AS espacio FROM registros r INNER JOIN espacios e ON r.id_espacio = e.id_espacio WHERE UPPER(r.placa) = $1 AND r.estado = 'activo'`,
            [placa]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: "El vehículo no se encuentra en el parqueadero"
            });
        }

        res.json(resultado.rows[0]);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: "Error al buscar el vehículo"
        });
    }
});

// Registrar la salida de un vehículo
router.put("/:placa", async (req, res) => {
    const placa = req.params.placa.trim().toUpperCase();

    let cliente;

    try {
        cliente = await pool.connect();

        await cliente.query("BEGIN");

        // Buscar el registro activo
        const vehiculo = await cliente.query(
            `SELECT * FROM registros WHERE UPPER(placa) = $1 AND estado = 'activo'`,
            [placa]
        );

        if (vehiculo.rows.length === 0) {
            await cliente.query("ROLLBACK");

            return res.status(404).json({
                mensaje: "El vehículo no tiene una entrada activa"
            });
        }

        const registro = vehiculo.rows[0];

        // Bloquear el espacio durante la operación
        await cliente.query(
            "SELECT * FROM espacios WHERE id_espacio = $1 FOR UPDATE",
            [registro.id_espacio]
        );

        // Actualizar el registro de salida
        const resultado = await cliente.query(
            `UPDATE registros SET fecha_salida = NOW(), estado = 'finalizado' WHERE id_registro = $1 AND estado = 'activo' RETURNING *`,
            [registro.id_registro]
        );

        // Verificar que el registro siga activo
        if (resultado.rows.length === 0) {
            await cliente.query("ROLLBACK");

            return res.status(409).json({
                mensaje: "La salida ya fue registrada"
            });
        }

        // Liberar el espacio
        await cliente.query(
            `UPDATE espacios SET estado = 'disponible' WHERE id_espacio = $1`,
            [registro.id_espacio]
        );

        await cliente.query("COMMIT");

        res.json({
            mensaje: "Salida registrada correctamente",
            registro: resultado.rows[0]
        });

    } catch (error) {
        if (cliente) {
            await cliente.query("ROLLBACK");
        }

        console.error(error);

        res.status(500).json({
            mensaje: "Error al registrar la salida"
        });

    } finally {
        if (cliente) {
            cliente.release();
        }
    }

    
});


// Buscar un vehículo activo por su placa
router.get("/:placa", async (req, res) => {

    const placa = req.params.placa.trim().toUpperCase();

    try {

        const resultado = await pool.query(
            `SELECT r.*, e.codigo AS espacio
             FROM registros r
             INNER JOIN espacios e
                ON r.id_espacio = e.id_espacio
             WHERE UPPER(r.placa) = $1
             AND r.estado = 'activo'`,
            [placa]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: "El vehículo no se encuentra en el parqueadero"
            });
        }

        res.json(resultado.rows[0]);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: "Error al buscar el vehículo"
        });
    }
});

// Bloquear las salidas sin pago
router.put("/:placa", (req, res) => {

    res.status(409).json({
        mensaje: "Debes registrar el pago antes de realizar la salida"
    });

});


export default router;
