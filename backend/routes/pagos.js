import express from "express";
import pool from "../db.js";

const router = express.Router();

// Tarifas por hora
const TARIFA_AUTOMOVIL = 2000;
const TARIFA_MOTOCICLETA = 1000;

// Calcular el valor a pagar
function calcularCobro(fechaEntrada, fechaSalida, tipoVehiculo) {
  const entrada = new Date(fechaEntrada);
  const salida = new Date(fechaSalida);

  // Diferencia de tiempo en milisegundos
  const diferencia = salida.getTime() - entrada.getTime();

  // Convertir a minutos y horas
  const minutos = Math.floor(diferencia / 60000);
  const horas = Math.max(1, Math.ceil(diferencia / 3600000));

  // Seleccionar la tarifa
  const tarifa =
    tipoVehiculo === "automovil" ? TARIFA_AUTOMOVIL : TARIFA_MOTOCICLETA;

  const total = horas * tarifa;

  return {
    minutos,
    horas_cobradas: horas,
    tarifa,
    total,
  };
}

// Calcular el cobro de un vehículo activo
router.get("/calcular/:placa", async (req, res) => {
  const placa = req.params.placa.trim().toUpperCase();

  try {
    const resultado = await pool.query(
      `SELECT r.*, e.codigo AS espacio,
                    NOW() AS fecha_actual
             FROM registros r
             INNER JOIN espacios e
                ON r.id_espacio = e.id_espacio
             WHERE UPPER(r.placa) = $1
             AND r.estado = 'activo'`,
      [placa],
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        mensaje: "El vehículo no se encuentra en el parqueadero",
      });
    }

    const vehiculo = resultado.rows[0];

    const cobro = calcularCobro(
      vehiculo.fecha_entrada,
      vehiculo.fecha_actual,
      vehiculo.tipo_vehiculo,
    );

    res.json({
      id_registro: vehiculo.id_registro,
      placa: vehiculo.placa,
      tipo_vehiculo: vehiculo.tipo_vehiculo,
      espacio: vehiculo.espacio,
      fecha_entrada: vehiculo.fecha_entrada,
      fecha_actual: vehiculo.fecha_actual,
      minutos: cobro.minutos,
      horas_cobradas: cobro.horas_cobradas,
      tarifa: cobro.tarifa,
      total: cobro.total,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: "Error al calcular el cobro",
    });
  }
});

// Registrar el pago y la salida
router.post("/", async (req, res) => {
  const { id_registro, metodo_pago, total_confirmado } = req.body || {};

  // Validar el registro
  if (!Number.isInteger(id_registro) || id_registro <= 0) {
    return res.status(400).json({
      mensaje: "Registro del vehículo incorrecto",
    });
  }

  // Validar el método de pago
  if (metodo_pago !== "efectivo" && metodo_pago !== "transferencia") {
    return res.status(400).json({
      mensaje: "Método de pago incorrecto",
    });
  }

  if (!Number.isInteger(total_confirmado) || total_confirmado <= 0) {
    return res.status(400).json({
      mensaje: "El total confirmado no es válido",
    });
  }

  let cliente;

  try {
    cliente = await pool.connect();

    await cliente.query("BEGIN");

    // Buscar el registro activo
    const resultado = await cliente.query(
      `SELECT * FROM registros
             WHERE id_registro = $1
             AND estado = 'activo'`,
      [id_registro],
    );

    if (resultado.rows.length === 0) {
      await cliente.query("ROLLBACK");

      return res.status(404).json({
        mensaje: "El vehículo no tiene una entrada activa",
      });
    }

    const vehiculo = resultado.rows[0];

    // Bloquear el espacio
    await cliente.query(
      `SELECT * FROM espacios
             WHERE id_espacio = $1
             FOR UPDATE`,
      [vehiculo.id_espacio],
    );

    // Comprobar nuevamente que el registro siga activo
    const registroActivo = await cliente.query(
      `SELECT * FROM registros
             WHERE id_registro = $1
             AND estado = 'activo'
             FOR UPDATE`,
      [id_registro],
    );

    if (registroActivo.rows.length === 0) {
      await cliente.query("ROLLBACK");

      return res.status(409).json({
        mensaje: "El registro ya fue finalizado",
      });
    }

    // Obtener la fecha actual de PostgreSQL
    const resultadoFecha = await cliente.query(
      "SELECT clock_timestamp() AS fecha",
    );

    const fechaSalida = resultadoFecha.rows[0].fecha;

    // Calcular nuevamente el cobro
    const cobro = calcularCobro(
      vehiculo.fecha_entrada,
      fechaSalida,
      vehiculo.tipo_vehiculo,
    );

    // Verificar que el precio no haya cambiado
    if (cobro.total !== total_confirmado) {
      await cliente.query("ROLLBACK");

      return res.status(409).json({
        mensaje: "El valor del cobro cambió. Consulta nuevamente.",
        total_actual: cobro.total,
      });
    }

    // Registrar el pago
    const pago = await cliente.query(
      `INSERT INTO pagos (
                id_registro,
                horas_cobradas,
                tarifa,
                total,
                metodo_pago,
                fecha_pago
             )
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
      [
        id_registro,
        cobro.horas_cobradas,
        cobro.tarifa,
        cobro.total,
        metodo_pago,
        fechaSalida,
      ],
    );

    // Finalizar el registro
    await cliente.query(
      `UPDATE registros
             SET fecha_salida = $1,
                 estado = 'finalizado'
             WHERE id_registro = $2`,
      [fechaSalida, id_registro],
    );

    // Liberar el espacio
    await cliente.query(
      `UPDATE espacios
             SET estado = 'disponible'
             WHERE id_espacio = $1`,
      [vehiculo.id_espacio],
    );

    // Confirmar todos los cambios
    await cliente.query("COMMIT");

    res.status(201).json({
      mensaje: "Pago y salida registrados correctamente",
      pago: pago.rows[0],
    });
  } catch (error) {
    if (cliente) {
      await cliente.query("ROLLBACK");
    }

    console.error(error);

    if (error.code === "23505") {
      return res.status(409).json({
        mensaje: "Este registro ya tiene un pago asociado",
      });
    }

    res.status(500).json({
      mensaje: "Error al registrar el pago",
    });
  } finally {
    if (cliente) {
      cliente.release();
    }
  }
});

// Consultar todos los pagos
router.get("/", async (req, res) => {
  try {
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
             ORDER BY p.fecha_pago DESC`,
    );

    res.json(resultado.rows);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: "Error al consultar los pagos",
    });
  }
});

export default router;
