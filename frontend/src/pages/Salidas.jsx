import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  CarFront,
  Bike,
  Clock,
  ParkingSquare,
  Wallet,
  ArrowRight,
  Info,
} from "lucide-react";

import { API_URL } from "../api";

export default function Salidas() {
  const navigate = useNavigate();

  const [placa, setPlaca] = useState("");
  const [vehiculo, setVehiculo] = useState(null);
  const [error, setError] = useState("");
  const [buscando, setBuscando] = useState(false);

  // Formatear fecha de Colombia
  function formatearFecha(fecha) {
    return new Date(fecha).toLocaleString("es-CO", {
      timeZone: "America/Bogota",
      hour12: false,
    });
  }

  // Buscar vehículo activo
  async function buscarVehiculo(evento) {
    evento.preventDefault();

    setError("");
    setVehiculo(null);
    setBuscando(true);

    try {
      const placaBusqueda = placa.trim().toUpperCase();

      const respuesta = await fetch(
        `${API_URL}/salidas/${encodeURIComponent(placaBusqueda)}`,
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

  // Enviar el vehículo al módulo de pagos
  function continuarPago() {
    navigate(`/pagos?placa=${encodeURIComponent(vehiculo.placa)}`);
  }

  return (
    <div className="space-y-8">
      {/* Encabezado */}
      <div>
        <h1 className="text-3xl font-semibold">Registrar salida</h1>

        <p className="text-slate-400 mt-2">
          Busca un vehículo para continuar con el pago.
        </p>
      </div>

      {/* Mensaje de error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-4">
          {error}
        </div>
      )}

      {/* Buscar vehículo */}
      <div className="bg-[#151b22] border border-[#28313b] rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-blue-500/10 text-blue-400 p-3 rounded-lg">
            <Search size={24} />
          </div>

          <div>
            <h2 className="text-xl font-semibold">Buscar vehículo</h2>

            <p className="text-sm text-slate-400 mt-1">
              Ingresa la placa del vehículo.
            </p>
          </div>
        </div>

        <form onSubmit={buscarVehiculo}>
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
              disabled={buscando}
              onChange={(evento) => {
                setPlaca(evento.target.value.toUpperCase());
                setVehiculo(null);
                setError("");
              }}
              className="w-full bg-[#0c1014] border border-[#28313b] rounded-lg px-4 py-3 outline-none focus:border-blue-500"
            />

            <button
              type="submit"
              disabled={buscando || !placa.trim()}
              className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg cursor-pointer disabled:opacity-50"
            >
              <Search size={18} />

              {buscando ? "Buscando..." : "Buscar"}
            </button>
          </div>
        </form>
      </div>

      {/* Información del vehículo */}
      {vehiculo ? (
        <div className="bg-[#151b22] border border-[#28313b] rounded-xl p-6 space-y-6">
          <div className="flex items-center gap-4">
            <div className="bg-blue-500/10 text-blue-400 p-4 rounded-xl">
              {vehiculo.tipo_vehiculo === "automovil" ? (
                <CarFront size={36} />
              ) : (
                <Bike size={36} />
              )}
            </div>

            <div>
              <h2 className="text-2xl font-semibold">{vehiculo.placa}</h2>

              <p className="text-slate-400 mt-1">
                {vehiculo.tipo_vehiculo === "automovil"
                  ? "Automóvil"
                  : "Motocicleta"}
              </p>
            </div>

            <span className="ml-auto text-green-400 bg-green-500/10 px-3 py-2 rounded-lg text-sm">
              Activo
            </span>
          </div>

          <hr className="border-[#28313b]" />

          {/* Información de entrada */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#0c1014] border border-[#28313b] rounded-xl p-5">
              <ParkingSquare size={24} className="text-blue-400" />

              <p className="text-sm text-slate-400 mt-3">Espacio asignado</p>

              <h3 className="text-2xl font-semibold mt-2">
                {vehiculo.espacio}
              </h3>
            </div>

            <div className="bg-[#0c1014] border border-[#28313b] rounded-xl p-5">
              <Clock size={24} className="text-slate-400" />

              <p className="text-sm text-slate-400 mt-3">Fecha de entrada</p>

              <h3 className="font-medium mt-2">
                {formatearFecha(vehiculo.fecha_entrada)}
              </h3>
            </div>
          </div>

          {/* Información del pago */}
          <div className="flex items-center gap-3 bg-amber-500/5 border border-amber-500/25 rounded-lg p-4">
            <Info size={22} className="text-amber-400 shrink-0" />

            <p className="text-sm text-amber-400">
              El vehículo debe realizar el pago antes de liberar el espacio.
            </p>
          </div>

          {/* Ir al módulo de pagos */}
          <button
            type="button"
            onClick={continuarPago}
            className="w-full sm:w-auto flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg cursor-pointer"
          >
            <Wallet size={20} />
            Continuar al pago
            <ArrowRight size={18} />
          </button>
        </div>
      ) : (
        !error && (
          <div className="bg-[#151b22] border border-dashed border-[#28313b] rounded-xl p-12 flex flex-col items-center text-center">
            <CarFront size={48} strokeWidth={1.5} className="text-slate-600" />

            <h2 className="text-lg font-medium mt-4">
              Ningún vehículo seleccionado
            </h2>

            <p className="text-sm text-slate-400 mt-2">
              Busca una placa para visualizar su información.
            </p>
          </div>
        )
      )}
    </div>
  );
}
