
import express from "express";
import ExcelJS from "exceljs";
import pool from "../db.js";

const router = express.Router();

// Convertir fechas a la hora de Colombia
function formatearFecha(fecha) {
    if (!fecha) {
        return "Pendiente";
    }

    return new Date(fecha).toLocaleString("es-CO", {
        timeZone: "America/Bogota",
        hour12: false
    });
}

// Exportar historial a Excel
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
        // Obtener la fecha seleccionada o la fecha actual
        const resultadoFecha = await pool.query(
            `SELECT TO_CHAR( COALESCE($1::DATE, CURRENT_DATE),'YYYY-MM-DD'
            ) AS fecha`,
            [fecha || null]
        );

        const fechaConsulta = resultadoFecha.rows[0].fecha;

        // Consultar el historial
        const resultado = await pool.query(
            `SELECT
                r.placa,
                r.tipo_vehiculo,
                e.codigo AS espacio,
                r.fecha_entrada,
                r.fecha_salida,
                r.estado
             FROM registros r
             INNER JOIN espacios e
                ON r.id_espacio = e.id_espacio
             WHERE r.fecha_entrada::DATE = $1::DATE
                OR r.fecha_salida::DATE = $1::DATE
             ORDER BY r.fecha_entrada DESC`,
            [fechaConsulta]
        );

        // Crear el archivo Excel
        const libro = new ExcelJS.Workbook();

        // Crear una hoja
        const hoja = libro.addWorksheet("Historial");

        // Configurar las columnas
        hoja.columns = [
            { header: "Placa", key: "placa", width: 15 },
            { header: "Tipo de vehículo", key: "tipo", width: 22 },
            { header: "Espacio", key: "espacio", width: 15 },
            { header: "Fecha de entrada", key: "entrada", width: 26 },
            { header: "Fecha de salida", key: "salida", width: 26 },
            { header: "Estado", key: "estado", width: 18 }
        ];

        // Agregar los registros
        resultado.rows.forEach((registro) => {
            hoja.addRow({
                placa: registro.placa,
                tipo: registro.tipo_vehiculo === "automovil"
                    ? "Automóvil"
                    : "Motocicleta",
                espacio: registro.espacio,
                entrada: formatearFecha(registro.fecha_entrada),
                salida: formatearFecha(registro.fecha_salida),
                estado: registro.estado === "activo"
                    ? "Activo"
                    : "Finalizado"
            });
        });

        // Estilo de los encabezados
        hoja.getRow(1).font = {
            bold: true,
            color: { argb: "FFFFFFFF" }
        };

        hoja.getRow(1).fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FF1E293B" }
        };

        hoja.getRow(1).height = 25;

        // Centrar el contenido
        hoja.eachRow((fila) => {
            fila.alignment = {
                vertical: "middle",
                horizontal: "center"
            };
        });

        // Nombre del archivo
        const nombreArchivo = `ParkControl_${fechaConsulta}.xlsx`;

        // Generar el archivo en memoria
        const archivo = await libro.xlsx.writeBuffer();

        // Configurar la descarga
        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );

        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${nombreArchivo}"`
        );

        // Enviar el archivo
        res.send(Buffer.from(archivo));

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
            mensaje: "Error al generar el archivo Excel"
        });
    }
});

export default router;
