import express from "express";
import pool from "../db.js";

const router = express.Router();

// Consultar el historial por fecha
router.get("/", async (req, res) => {
    const { fecha } = req.query;

    // Validar el formato de la fecha
    if (
        fecha !== undefined &&
        (typeof fecha !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(fecha))
    ) {
        return res.status(400).json({
            mensaje: "La fecha debe tener el formato YYYY-MM-DD"
        });
    }

    try {
        const resultado = await pool.query(
            `SELECT
                r.id_registro,
                r.placa,
                r.tipo_vehiculo,
                e.codigo AS espacio,
                r.fecha_entrada,
                r.fecha_salida,
                r.estado
             FROM registros r
             INNER JOIN espacios e
                ON r.id_espacio = e.id_espacio
             WHERE r.fecha_entrada::DATE = COALESCE($1::DATE, CURRENT_DATE)
                OR r.fecha_salida::DATE = COALESCE($1::DATE, CURRENT_DATE)
             ORDER BY r.fecha_entrada DESC`,
            [fecha || null]
        );

        res.json(resultado.rows);

    } catch (error) {
        console.error(error);

        if (
            error.code === "22007" ||
            error.code === "22008"
        ) {
            return res.status(400).json({
                mensaje: "La fecha ingresada no es válida"
            });
        }

        res.status(500).json({
            mensaje: "Error al consultar el historial"
        });
    }
});

export default router;
