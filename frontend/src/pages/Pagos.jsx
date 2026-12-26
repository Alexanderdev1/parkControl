import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  CarFront,
  Bike,
  Wallet,
  Banknote,
  Smartphone,
  CircleCheck,
  Download,
} from "lucide-react";

import { API_URL } from "../api";

export default function Pagos() {
  const [parametros] = useSearchParams();
  const placaRecibida = parametros.get("placa") || "";
  const [placa, setPlaca] = useState(placaRecibida);
  const [vehiculo, setVehiculo] = useState(null);
  const [metodoPago, setMetodoPago] = useState("efectivo");
  const [pagoRealizado, setPagoRealizado] = useState(null);

  const [abriendoCaja, setAbriendoCaja] = useState(false);
  const [mensajeCaja, setMensajeCaja] = useState("");

  const [error, setError] = useState("");
  const [buscando, setBuscando] = useState(false);
  const [guardando, setGuardando] = useState(false);

  // Formatear dinero
  function formatearDinero(valor) {
    return (
      "$" +
      Number(valor).toLocaleString("es-CO", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      })
    );
  }

  // Mostrar fecha y hora de Colombia
  function formatearFecha(fecha) {
    return new Date(fecha).toLocaleString("es-CO", {
      timeZone: "America/Bogota",
      hour12: false,
    });
  }

  // Mostrar el tiempo de permanencia
  function formatearTiempo(minutos) {
    const horas = Math.floor(minutos / 60);
    const restantes = minutos % 60;

    return `${horas} h ${restantes} min`;
  }

  // Buscar vehículo y calcular el cobro
  async function buscarVehiculo(placaBusqueda) {
    setError("");
    setVehiculo(null);
    setPagoRealizado(null);

    if (!placaBusqueda.trim()) {
      setError("Debes ingresar la placa del vehículo.");
      return;
    }

    setBuscando(true);

    try {
      const respuesta = await fetch(
        `${API_URL}/pagos/calcular/${encodeURIComponent(placaBusqueda.trim().toUpperCase())}`,
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje);
      }

      setVehiculo(datos);
    } catch (error) {
      setError(error.message);
    } finally {
      setBuscando(false);
    }
  }

  //Funcion abrir caja
  async function abrirCaja() {
    setAbriendoCaja(true);
    setMensajeCaja("");
    setError("");

    try {
        const respuesta = await fetch(
            "http://127.0.0.1:3001/api/caja/abrir",
            {
                method: "POST",
                headers: {
                    "X-ParkControl": "abrir-caja"
                }
            }
        );

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(datos.mensaje);
        }

        setMensajeCaja(datos.mensaje);

    } catch (error) {
        setError(error.message);

    } finally {
        setAbriendoCaja(false);
    }
}

  // Ejecutar la búsqueda manual
  function enviarBusqueda(evento) {
    evento.preventDefault();

    buscarVehiculo(placa);
  }

  // Buscar automáticamente si recibimos una placa
  useEffect(() => {
    if (placaRecibida) {
      setPlaca(placaRecibida);

      buscarVehiculo(placaRecibida);
    }
  }, [placaRecibida]);

  // Confirmar el pago y la salida
  async function registrarPago() {
    if (!vehiculo) {
      return;
    }

    setError("");
    setGuardando(true);

    try {
      const respuesta = await fetch(`${API_URL}/pagos`, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          id_registro: vehiculo.id_registro,
          metodo_pago: metodoPago,
          total_confirmado: vehiculo.total,
        }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        // Si el cobro cambió o el vehículo ya salió
        if (respuesta.status === 409 || respuesta.status === 404) {
          setVehiculo(null);
        }

        throw new Error(datos.mensaje);
      }

      // Guardar la información del pago realizado
      setPagoRealizado({
        ...datos.pago,
        placa: vehiculo.placa,
        espacio: vehiculo.espacio,
      });

      // Limpiar el formulario
      setVehiculo(null);
      setPlaca("");
      setMetodoPago("efectivo");
    } catch (error) {
      setError(error.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Encabezado */}
      <div>
       <div className="flex flex-wrap items-center justify-between gap-4">

    <div>
        <h1 className="text-3xl font-semibold">
            Registrar pago
        </h1>

        <p className="text-slate-400 mt-2">
            Consulta y liquida el servicio de parqueadero.
        </p>
    </div>

    <button
        type="button"
        onClick={abrirCaja}
        disabled={abriendoCaja}
        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-5 py-3 rounded-lg cursor-pointer disabled:opacity-50"
    >
        <Wallet size={20} />

        {abriendoCaja ? "Abriendo..." : "Abrir caja"}
    </button>
</div>
{/* Mensaje de apertura de caja */}
{mensajeCaja && (
    <div className="bg-green-500/10 border border-green-500/30 text-green-400 rounded-lg p-4">
        {mensajeCaja}
    </div>
)}
      </div>

      {/* Tarifas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-[#151b22] border border-[#28313b] rounded-xl p-5 flex items-center gap-4">
          <div className="bg-blue-500/10 text-blue-400 p-4 rounded-xl">
            <CarFront size={30} />
          </div>

          <div>
            <p className="text-slate-400 text-sm">Automóviles</p>

            <h2 className="text-2xl font-semibold mt-1">$2.000</h2>

            <p className="text-xs text-slate-500">Por hora iniciada</p>
          </div>
        </div>

        <div className="bg-[#151b22] border border-[#28313b] rounded-xl p-5 flex items-center gap-4">
          <div className="bg-blue-500/10 text-blue-400 p-4 rounded-xl">
            <Bike size={30} />
          </div>

          <div>
            <p className="text-slate-400 text-sm">Motocicletas</p>

            <h2 className="text-2xl font-semibold mt-1">$1.000</h2>

            <p className="text-xs text-slate-500">Por hora iniciada</p>
          </div>
        </div>
      </div>

      {/* Mensaje de error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-4">
          {error}
        </div>
      )}

      {/* Buscar vehículo */}
      <div className="bg-[#151b22] border border-[#28313b] rounded-xl p-6">
        <h2 className="text-xl font-semibold mb-2">Buscar vehículo</h2>

        <p className="text-sm text-slate-400 mb-6">
          Ingresa la placa para calcular el total a pagar.
        </p>

        <form onSubmit={enviarBusqueda}>
          <label htmlFor="placa" className="block text-sm text-slate-300 mb-2">
            Placa del vehículo
          </label>

          <div className="flex flex-col sm:flex-row gap-3 max-w-xl">
            <input
              id="placa"
              type="text"
              placeholder="Ej. ABC123"
              value={placa}
              maxLength={10}
              required
              disabled={buscando || guardando}
              onChange={(evento) => {
                setPlaca(evento.target.value.toUpperCase());
                setVehiculo(null);
                setPagoRealizado(null);
                setError("");
              }}
              className="w-full bg-[#0c1014] border border-[#28313b] rounded-lg px-4 py-3 outline-none focus:border-blue-500"
            />

            <button
              type="submit"
              disabled={buscando || guardando || !placa.trim()}
              className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 rounded-lg px-6 py-3 cursor-pointer disabled:opacity-50"
            >
              <Search size={18} />

              {buscando ? "Buscando..." : "Buscar"}
            </button>
          </div>
        </form>
      </div>

      {/* Información del vehículo y cobro */}
      {vehiculo && (
        <div className="bg-[#151b22] border border-[#28313b] rounded-xl p-6 space-y-6">
          <div className="flex items-center gap-4">
            <div className="bg-blue-500/10 text-blue-400 p-4 rounded-xl">
              {vehiculo.tipo_vehiculo === "automovil" ? (
                <CarFront size={32} />
              ) : (
                <Bike size={32} />
              )}
            </div>

            <div>
              <h2 className="text-2xl font-semibold">{vehiculo.placa}</h2>

              <p className="text-slate-400 mt-1">
                {vehiculo.tipo_vehiculo === "automovil"
                  ? "Automóvil"
                  : "Motocicleta"}
                {" · Espacio "}
                {vehiculo.espacio}
              </p>
            </div>
          </div>

          <hr className="border-[#28313b]" />

          {/* Información de permanencia */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#0c1014] rounded-lg p-4">
              <p className="text-sm text-slate-400">Fecha de entrada</p>

              <p className="font-medium mt-2">
                {formatearFecha(vehiculo.fecha_entrada)}
              </p>
            </div>

            <div className="bg-[#0c1014] rounded-lg p-4">
              <p className="text-sm text-slate-400">Fecha de consulta</p>

              <p className="font-medium mt-2">
                {formatearFecha(vehiculo.fecha_actual)}
              </p>
            </div>

            <div className="bg-[#0c1014] rounded-lg p-4">
              <p className="text-sm text-slate-400">Permanencia</p>

              <p className="font-medium mt-2">
                {formatearTiempo(vehiculo.minutos)}
              </p>
            </div>

            <div className="bg-[#0c1014] rounded-lg p-4">
              <p className="text-sm text-slate-400">Horas cobradas</p>

              <p className="font-medium mt-2">{vehiculo.horas_cobradas} h</p>
            </div>
          </div>

          {/* Total a pagar */}
          <div className="bg-[#0c1014] border border-green-500/25 rounded-xl p-6">
            <div className="flex justify-between items-center gap-3 mb-5">
              <p className="text-slate-400">Tarifa por hora</p>

              <p className="font-medium">{formatearDinero(vehiculo.tarifa)}</p>
            </div>

            <hr className="border-[#28313b] mb-5" />

            <p className="text-sm text-slate-400">Total a pagar</p>

            <h2 className="text-4xl font-semibold text-green-400 mt-2">
              {formatearDinero(vehiculo.total)}
            </h2>

            <p className="text-xs text-slate-500 mt-2">
              Pesos colombianos (COP)
            </p>
          </div>

          {/* Método de pago */}
          <div>
            <h3 className="font-medium mb-4">Método de pago</h3>

            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                disabled={guardando}
                aria-pressed={metodoPago === "efectivo"}
                onClick={() => setMetodoPago("efectivo")}
                className={`flex flex-col items-center gap-3 border rounded-xl p-5 cursor-pointer ${
                  metodoPago === "efectivo"
                    ? "bg-blue-500/10 border-blue-500 text-blue-400"
                    : "bg-[#0c1014] border-[#28313b] text-slate-400"
                }`}
              >
                <Banknote size={28} />
                Efectivo
              </button>

              <button
                type="button"
                disabled={guardando}
                aria-pressed={metodoPago === "transferencia"}
                onClick={() => setMetodoPago("transferencia")}
                className={`flex flex-col items-center gap-3 border rounded-xl p-5 cursor-pointer ${
                  metodoPago === "transferencia"
                    ? "bg-blue-500/10 border-blue-500 text-blue-400"
                    : "bg-[#0c1014] border-[#28313b] text-slate-400"
                }`}
              >
                <Smartphone size={28} />
                Transferencia
              </button>
            </div>
          </div>

          <p className="text-sm text-slate-400">
            Confirma únicamente cuando hayas recibido el dinero. El espacio será
            liberado automáticamente.
          </p>

          {/* Confirmar pago */}
          <button
            type="button"
            onClick={registrarPago}
            disabled={guardando}
            className="w-full flex items-center justify-center gap-3 bg-green-600 hover:bg-green-700 rounded-lg px-6 py-4 font-medium cursor-pointer disabled:opacity-50"
          >
            <Wallet size={20} />

            {guardando ? "Registrando pago..." : "Confirmar pago y salida"}
          </button>
        </div>
      )}

      {/* Confirmación del pago */}
      {pagoRealizado && (
        <div className="bg-[#151b22] border border-green-500/30 rounded-xl p-8 max-w-xl mx-auto space-y-6">
          <div className="flex flex-col items-center text-center">
            <div className="bg-green-500/10 text-green-400 rounded-full p-5">
              <CircleCheck size={48} />
            </div>

            <h2 className="text-2xl font-semibold mt-4">¡Pago registrado!</h2>

            <p className="text-slate-400 text-sm mt-2">
              La salida se registró correctamente.
            </p>

            <h3 className="text-4xl font-semibold text-green-400 mt-5">
              {formatearDinero(pagoRealizado.total)}
            </h3>
          </div>

          <div className="bg-[#0c1014] rounded-xl p-5 space-y-4">
            <div className="flex justify-between">
              <p className="text-slate-400">Placa</p>
              <p>{pagoRealizado.placa}</p>
            </div>

            <div className="flex justify-between">
              <p className="text-slate-400">Espacio liberado</p>
              <p>{pagoRealizado.espacio}</p>
            </div>

            <div className="flex justify-between">
              <p className="text-slate-400">Método de pago</p>

              <p>
                {pagoRealizado.metodo_pago === "efectivo"
                  ? "Efectivo"
                  : "Transferencia"}
              </p>
            </div>

            <div className="flex justify-between">
              <p className="text-slate-400">Comprobante</p>

              <p>{String(pagoRealizado.id_pago).padStart(6, "0")}</p>
            </div>
          </div>

          {/* Descargar comprobante */}
          <a
            href={`${API_URL}/comprobantes/${pagoRealizado.id_pago}`}
            className="flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 rounded-lg px-6 py-3 font-medium"
          >
            <Download size={20} />
            Descargar comprobante PDF
          </a>

          <button
            type="button"
            onClick={() => setPagoRealizado(null)}
            className="w-full border border-[#28313b] hover:bg-slate-800 rounded-lg px-6 py-3 cursor-pointer"
          >
            Registrar otro pago
          </button>
        </div>
      )}
    </div>
  );
}
