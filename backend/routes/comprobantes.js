import express from "express";
import PDFDocument from "pdfkit";
import pool from "../db.js";

const router = express.Router();

// Mostrar fecha y hora de Colombia
function formatearFecha(fecha) {
  return new Date(fecha).toLocaleString("es-CO", {
    timeZone: "America/Bogota",
    hour12: false,
  });
}

// Formatear valores monetarios
function formatearDinero(valor) {
  return "$" + Number(valor).toLocaleString("es-CO");
}

// Descargar comprobante de pago
router.get("/:id", async (req, res) => {
  const idPago = Number(req.params.id);

  if (!Number.isInteger(idPago) || idPago <= 0) {
    return res.status(400).json({
      mensaje: "Identificador de pago incorrecto",
    });
  }

  try {
    // Consultar la información del pago
    const resultado = await pool.query(
      `SELECT
                p.*,
                r.placa,
                r.tipo_vehiculo,
                r.fecha_entrada,
                r.fecha_salida,
                e.codigo AS espacio
             FROM pagos p
             INNER JOIN registros r
                ON p.id_registro = r.id_registro
             INNER JOIN espacios e
                ON r.id_espacio = e.id_espacio
             WHERE p.id_pago = $1
             AND r.estado = 'finalizado'`,
      [idPago],
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        mensaje: "No se encontró el comprobante",
      });
    }

    const pago = resultado.rows[0];

    // Calcular el tiempo de permanencia
    const diferencia =
      new Date(pago.fecha_salida).getTime() -
      new Date(pago.fecha_entrada).getTime();

    const minutos = Math.floor(diferencia / 60000);

    const horas = Math.floor(minutos / 60);
    const minutosRestantes = minutos % 60;

    // Número del comprobante
    const numero = String(pago.id_pago).padStart(6, "0");

    // Crear documento PDF
    const documento = new PDFDocument({
      size: [320, 600],
      margin: 25,
    });

    const nombreArchivo = `ParkControl_Comprobante_${numero}.pdf`;

    // Configurar la descarga
    res.setHeader("Content-Type", "application/pdf");

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${nombreArchivo}"`,
    );

    // Enviar el documento al navegador
    documento.pipe(res);

    // Encabezado
    documento
      .font("Helvetica-Bold")
      .fontSize(25)
      .fillColor("#111827")
      .text("ParkControl", {
        align: "center",
      });

    documento
      .font("Helvetica")
      .fontSize(10)
      .fillColor("#64748b")
      .text("Servicio de parqueadero", {
        align: "center",
      });

    documento.moveDown();

    documento
      .font("Helvetica-Bold")
      .fontSize(12)
      .fillColor("#111827")
      .text("COMPROBANTE DE PAGO", {
        align: "center",
      });

    documento.font("Helvetica").fontSize(10).text(`N. ${numero}`, {
      align: "center",
    });

    documento.moveDown();

    // Línea divisoria
    documento
      .moveTo(25, documento.y)
      .lineTo(295, documento.y)
      .strokeColor("#cbd5e1")
      .stroke();

    documento.moveDown();

    // Información del vehículo
    documento.font("Helvetica").fontSize(10).fillColor("#111827");

    documento.text(`Placa: ${pago.placa}`);

    documento.moveDown(0.5);

    documento.text(
      `Tipo: ${
        pago.tipo_vehiculo === "automovil" ? "Automóvil" : "Motocicleta"
      }`,
    );

    documento.moveDown(0.5);

    documento.text(`Espacio: ${pago.espacio}`);

    documento.moveDown(0.5);

    documento.text(`Entrada: ${formatearFecha(pago.fecha_entrada)}`);

    documento.moveDown(0.5);

    documento.text(`Salida: ${formatearFecha(pago.fecha_salida)}`);

    documento.moveDown(0.5);

    documento.text(`Permanencia: ${horas} h ${minutosRestantes} min`);

    documento.moveDown(0.5);

    documento.text(`Horas cobradas: ${pago.horas_cobradas}`);

    documento.moveDown(0.5);

    documento.text(`Tarifa por hora: ${formatearDinero(pago.tarifa)}`);

    documento.moveDown(0.5);

    documento.text(
      `Método de pago: ${
        pago.metodo_pago === "efectivo" ? "Efectivo" : "Transferencia"
      }`,
    );

    documento.moveDown(0.5);

    documento.text(`Fecha de pago: ${formatearFecha(pago.fecha_pago)}`);

    documento.moveDown();

    // Línea divisoria
    documento
      .moveTo(25, documento.y)
      .lineTo(295, documento.y)
      .strokeColor("#cbd5e1")
      .stroke();

    documento.moveDown();

    // Total pagado
    documento
      .font("Helvetica-Bold")
      .fontSize(11)
      .fillColor("#111827")
      .text("TOTAL PAGADO", {
        align: "center",
      });

    documento.fontSize(25).text(`${formatearDinero(pago.total)} COP`, {
      align: "center",
    });

    documento.moveDown(0.5);

    documento.fontSize(12).fillColor("#16a34a").text("PAGADO", {
      align: "center",
    });

    documento.moveDown();

    // Mensaje final
    documento
      .font("Helvetica")
      .fontSize(9)
      .fillColor("#64748b")
      .text("Gracias por utilizar nuestro servicio.", {
        align: "center",
      });

    documento.moveDown(0.5);

    documento.text("Comprobante académico, no fiscal.", {
      align: "center",
    });

    // Finalizar documento
    documento.end();
  } catch (error) {
    console.error(error);

    if (!res.headersSent) {
      res.status(500).json({
        mensaje: "Error al generar el comprobante",
      });
    } else {
      res.destroy();
    }
  }
});

export default router;
