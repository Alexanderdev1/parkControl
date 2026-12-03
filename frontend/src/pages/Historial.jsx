import { useState, useEffect } from "react";
import {
  CalendarDays,
  FileSpreadsheet,
  History,
  LogIn,
  LogOut,
  CarFront,
  Bike,
  CalendarX,
} from "lucide-react";
import { API_URL } from "../api";
import Tarjeta from "../components/Targeta";

// Obtener una fecha con formato YYYY-MM-DD en Colombia
function obtenerFecha(fecha = new Date()) {
  return new Date(fecha).toLocaleDateString("en-CA", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

// Mostrar fecha y hora de Colombia
function formatearFecha(fecha) {
  if (!fecha) {
    return "Pendiente";
  }

  return new Date(fecha).toLocaleString("es-CO", {
    timeZone: "America/Bogota",
    hour12: false,
  });
}

export default function Historial() {
  const [fecha, setFecha] = useState(obtenerFecha());
  const [registros, setRegistros] = useState([]);

  const [cargando, setCargando] = useState(true);
  const [descargando, setDescargando] = useState(false);
  const [error, setError] = useState("");

  // Consultar historial al cambiar la fecha
  useEffect(() => {
    async function obtenerHistorial() {
      setCargando(true);
      setError("");
      setRegistros([]);

      try {
        const respuesta = await fetch(`${API_URL}/historial?fecha=${fecha}`, {
          signal: controlador.signal,
        });

        if (!respuesta.ok) {
          throw new Error("Error al consultar el historial");
        }

        const datos = await respuesta.json();

        setRegistros(datos);
      } catch (error) {
        if (error.name !== "AbortError") {
          setError("No se pudo consultar el historial.");
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCargando(false);
        }
      }
    }

    const controlador = new AbortController();

    obtenerHistorial();

    return () => controlador.abort();
  }, [fecha]);

  // Descargar el historial en Excel
  async function exportarExcel() {
    setDescargando(true);
    setError("");

    try {
      const respuesta = await fetch(`${API_URL}/excel?fecha=${fecha}`);

      if (!respuesta.ok) {
        throw new Error("No se pudo exportar el historial.");
      }

      const archivo = await respuesta.blob();

      // Crear un enlace temporal para descargar el archivo
      const url = URL.createObjectURL(archivo);

      const enlace = document.createElement("a");

      enlace.href = url;
      enlace.download = `ParkControl_${fecha}.xlsx`;

      enlace.click();

      URL.revokeObjectURL(url);
    } catch (error) {
      setError("No se pudo descargar el archivo Excel.");
    } finally {
      setDescargando(false);
    }
  }

  // Contar las entradas de la fecha seleccionada
  const entradas = registros.filter(
    (registro) => obtenerFecha(registro.fecha_entrada) === fecha,
  ).length;

  // Contar las salidas de la fecha seleccionada
  const salidas = registros.filter(
    (registro) =>
      registro.fecha_salida && obtenerFecha(registro.fecha_salida) === fecha,
  ).length;

  return (
    <div className="space-y-8">
      {/* Encabezado */}
      <div>
        <h1 className="text-3xl font-semibold">Historial de movimientos</h1>

        <p className="text-slate-400 mt-2">
          Consulta y exporta las entradas y salidas del parqueadero.
        </p>
      </div>

      {/* Mensaje de error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-4">
          {error}
        </div>
      )}

      {/* Filtro por fecha */}
      <div className="bg-[#151b22] border border-[#28313b] rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-blue-500/10 text-blue-400 p-3 rounded-lg">
            <CalendarDays size={24} />
          </div>

          <div>
            <h2 className="text-xl font-semibold">Consultar movimientos</h2>

            <p className="text-sm text-slate-400 mt-1">
              Selecciona la fecha que deseas consultar.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <div className="w-full sm:w-56">
            <label
              htmlFor="fecha"
              className="block text-sm text-slate-300 mb-2"
            >
              Fecha de consulta
            </label>

            <input
              id="fecha"
              type="date"
              value={fecha}
              max={obtenerFecha()}
              disabled={descargando}
              onChange={(evento) => {
                if (evento.target.value) {
                  setFecha(evento.target.value);
                }
              }}
              className="w-full bg-[#0c1014] border border-[#28313b] rounded-lg px-4 py-3 outline-none focus:border-blue-500 scheme-dark"
            />
          </div>

          <button
            type="button"
            disabled={descargando}
            onClick={() => setFecha(obtenerFecha())}
            className="border border-[#28313b] hover:bg-slate-800 px-5 py-3 rounded-lg cursor-pointer"
          >
            Hoy
          </button>

          <button
            type="button"
            onClick={exportarExcel}
            disabled={descargando || cargando}
            className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 px-5 py-3 rounded-lg cursor-pointer disabled:opacity-50 sm:ml-auto"
          >
            <FileSpreadsheet size={20} />

            {descargando ? "Descargando..." : "Exportar Excel"}
          </button>
        </div>
      </div>

      {cargando ? (
        <p className="text-slate-400">Cargando historial...</p>
      ) : (
        <>
          {/* Tarjetas de resumen */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Tarjeta
              titulo="Total registros"
              valor={registros.length}
              icono={History}
              color="bg-blue-500/10 text-blue-400"
            />

            <Tarjeta
              titulo="Entradas"
              valor={entradas}
              icono={LogIn}
              color="bg-green-500/10 text-green-400"
            />

            <Tarjeta
              titulo="Salidas"
              valor={salidas}
              icono={LogOut}
              color="bg-amber-500/10 text-amber-400"
            />
          </div>

          {/* Tabla de historial */}
          <div className="bg-[#151b22] border border-[#28313b] rounded-xl overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 p-6">
              <h2 className="text-xl font-semibold">Movimientos registrados</h2>

              <span className="text-sm text-slate-400">
                {registros.length} registros
              </span>
            </div>

            {registros.length === 0 ? (
              <div className="flex flex-col items-center text-center p-12 border-t border-[#28313b]">
                <CalendarX
                  size={48}
                  strokeWidth={1.5}
                  className="text-slate-600"
                />

                <h3 className="text-lg font-medium mt-4">No hay registros</h3>

                <p className="text-sm text-slate-400 mt-2">
                  No hay movimientos para la fecha seleccionada.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#11161c] text-slate-400 border-y border-[#28313b]">
                    <tr>
                      <th className="px-6 py-4 font-medium">Placa</th>

                      <th className="px-6 py-4 font-medium">
                        Tipo de vehículo
                      </th>

                      <th className="px-6 py-4 font-medium">Espacio</th>

                      <th className="px-6 py-4 font-medium">
                        Fecha de entrada
                      </th>

                      <th className="px-6 py-4 font-medium">Fecha de salida</th>

                      <th className="px-6 py-4 font-medium">Estado</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#28313b]">
                    {registros.map((registro) => (
                      <tr
                        key={registro.id_registro}
                        className="hover:bg-white/5"
                      >
                        {/* Placa */}
                        <td className="px-6 py-5 font-medium whitespace-nowrap">
                          {registro.placa}
                        </td>

                        {/* Tipo de vehículo */}
                        <td className="px-6 py-5 whitespace-nowrap">
                          <div className="flex items-center gap-2 text-slate-300">
                            {registro.tipo_vehiculo === "automovil" ? (
                              <CarFront size={18} />
                            ) : (
                              <Bike size={18} />
                            )}

                            {registro.tipo_vehiculo === "automovil"
                              ? "Automóvil"
                              : "Motocicleta"}
                          </div>
                        </td>

                        {/* Espacio */}
                        <td className="px-6 py-5">
                          <span className="bg-blue-500/10 text-blue-400 px-3 py-1.5 rounded-md">
                            {registro.espacio}
                          </span>
                        </td>

                        {/* Fecha de entrada */}
                        <td className="px-6 py-5 text-slate-300 whitespace-nowrap">
                          {formatearFecha(registro.fecha_entrada)}
                        </td>

                        {/* Fecha de salida */}
                        <td className="px-6 py-5 whitespace-nowrap">
                          {registro.fecha_salida ? (
                            <span className="text-slate-300">
                              {formatearFecha(registro.fecha_salida)}
                            </span>
                          ) : (
                            <span className="text-amber-400">Pendiente</span>
                          )}
                        </td>

                        {/* Estado */}
                        <td className="px-6 py-5">
                          <span
                            className={`inline-block px-3 py-1.5 rounded-md text-xs font-medium ${
                              registro.estado === "activo"
                                ? "bg-amber-500/10 text-amber-400"
                                : "bg-green-500/10 text-green-400"
                            }`}
                          >
                            {registro.estado === "activo"
                              ? "Activo"
                              : "Finalizado"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
