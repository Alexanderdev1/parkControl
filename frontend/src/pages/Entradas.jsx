import { useState, useEffect } from "react";
import { CarFront, Bike, LogIn, CircleCheck } from "lucide-react";

import { API_URL } from "../api";
import EspacioCard from "../components/EspacioCard";

export default function Entradas() {
  const [placa, setPlaca] = useState("");
  const [tipoVehiculo, setTipoVehiculo] = useState("automovil");
  const [idEspacio, setIdEspacio] = useState(null);

  const [espacios, setEspacios] = useState([]);

  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  // Obtener los espacios disponibles
  async function obtenerEspacios() {
    setCargando(true);

    try {
      const respuesta = await fetch(`${API_URL}/espacios/disponibles`);

      if (!respuesta.ok) {
        throw new Error("Error al obtener los espacios");
      }

      const datos = await respuesta.json();

      setEspacios(datos);
    } catch (error) {
      setEspacios([]);
      setIdEspacio(null);
      setError("No se pudieron cargar los espacios disponibles.");
    } finally {
      setCargando(false);
    }
  }

  // Cargar los espacios al abrir la página
  useEffect(() => {
    obtenerEspacios();
  }, []);

  // Registrar la entrada del vehículo
  async function registrarEntrada(evento) {
    evento.preventDefault();

    setMensaje("");
    setError("");

    if (!placa.trim()) {
      setError("Debes ingresar la placa del vehículo.");
      return;
    }

    if (!idEspacio) {
      setError("Debes seleccionar un espacio disponible.");
      return;
    }

    setGuardando(true);

    try {
      const respuesta = await fetch(`${API_URL}/entradas`, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          placa: placa.trim().toUpperCase(),
          tipo_vehiculo: tipoVehiculo,
          id_espacio: idEspacio,
        }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje);
      }

      setMensaje(datos.mensaje);

      // Limpiar el formulario
      setPlaca("");
      setTipoVehiculo("automovil");
      setIdEspacio(null);

      // Actualizar los espacios disponibles
      await obtenerEspacios();
    } catch (error) {
      setError(error.message);
      setIdEspacio(null);

      // Actualizar por si el espacio ya fue ocupado
      await obtenerEspacios();
    } finally {
      setGuardando(false);
    }
  }

  // Obtener la información del espacio seleccionado
  const espacioSeleccionado = espacios.find(
    (espacio) => espacio.id_espacio === idEspacio,
  );

  return (
    <div className="space-y-8">
      {/* Encabezado */}
      <div>
        <h1 className="text-3xl font-semibold">Registrar entrada</h1>

        <p className="text-slate-400 mt-2">
          Registra un vehículo y asigna un espacio disponible.
        </p>
      </div>

      {/* Mensaje de éxito */}
      {mensaje && (
        <div className="flex items-center gap-3 bg-green-500/10 border border-green-500/30 text-green-400 rounded-lg p-4">
          <CircleCheck size={20} />
          {mensaje}
        </div>
      )}

      {/* Mensaje de error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-4">
          {error}
        </div>
      )}

      <form onSubmit={registrarEntrada} className="space-y-6">
        {/* Información del vehículo */}
        <div className="bg-[#151b22] border border-[#28313b] rounded-xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-blue-500/10 text-blue-400 p-3 rounded-lg">
              <CarFront size={24} />
            </div>

            <div>
              <h2 className="text-xl font-semibold">
                Información del vehículo
              </h2>

              <p className="text-sm text-slate-400 mt-1">
                Completa los datos del ingreso.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Placa */}
            <div>
              <label
                htmlFor="placa"
                className="block text-sm text-slate-300 mb-2"
              >
                Placa del vehículo
              </label>

              <input
                id="placa"
                type="text"
                placeholder="Ej. ABC123"
                value={placa}
                maxLength={10}
                required
                disabled={guardando}
                onChange={(evento) =>
                  setPlaca(evento.target.value.toUpperCase())
                }
                className="w-full bg-[#0c1014] border border-[#28313b] rounded-lg px-4 py-3 outline-none focus:border-blue-500 placeholder:text-slate-600"
              />
            </div>

            {/* Tipo de vehículo */}
            <div>
              <p className="text-sm text-slate-300 mb-2">Tipo de vehículo</p>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={guardando}
                  aria-pressed={tipoVehiculo === "automovil"}
                  onClick={() => setTipoVehiculo("automovil")}
                  className={`flex flex-col items-center gap-3 border rounded-lg p-4 cursor-pointer ${
                    tipoVehiculo === "automovil"
                      ? "bg-blue-500/10 border-blue-500 text-blue-400"
                      : "bg-[#0c1014] border-[#28313b] text-slate-400"
                  }`}
                >
                  <CarFront size={28} />
                  <span className="text-sm">Automóvil</span>
                </button>

                <button
                  type="button"
                  disabled={guardando}
                  aria-pressed={tipoVehiculo === "motocicleta"}
                  onClick={() => setTipoVehiculo("motocicleta")}
                  className={`flex flex-col items-center gap-3 border rounded-lg p-4 cursor-pointer ${
                    tipoVehiculo === "motocicleta"
                      ? "bg-blue-500/10 border-blue-500 text-blue-400"
                      : "bg-[#0c1014] border-[#28313b] text-slate-400"
                  }`}
                >
                  <Bike size={28} />
                  <span className="text-sm">Motocicleta</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Seleccionar espacio */}
        <div className="bg-[#151b22] border border-[#28313b] rounded-xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-xl font-semibold">Seleccionar espacio</h2>

              <p className="text-sm text-slate-400 mt-1">
                Elige un puesto disponible.
              </p>
            </div>

            <span className="bg-green-500/10 text-green-400 text-sm px-3 py-2 rounded-lg">
              {espacios.length} disponibles
            </span>
          </div>

          {cargando ? (
            <p className="text-slate-400">Cargando espacios...</p>
          ) : espacios.length === 0 ? (
            <p className="text-slate-400 text-center py-8">
              No hay espacios disponibles para seleccionar.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {espacios.map((espacio) => (
                <button
                  key={espacio.id_espacio}
                  type="button"
                  disabled={guardando}
                  aria-pressed={idEspacio === espacio.id_espacio}
                  onClick={() => setIdEspacio(espacio.id_espacio)}
                  className={`rounded-xl cursor-pointer ${
                    idEspacio === espacio.id_espacio
                      ? "ring-2 ring-blue-500"
                      : "hover:ring-2 hover:ring-green-500/50"
                  }`}
                >
                  <EspacioCard espacio={espacio} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Resumen del ingreso */}
        <div className="bg-[#151b22] border border-[#28313b] rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-5">Resumen del ingreso</h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#0c1014] rounded-lg p-4">
              <p className="text-sm text-slate-400">Placa</p>

              <p className="font-medium mt-2">{placa || "Sin ingresar"}</p>
            </div>

            <div className="bg-[#0c1014] rounded-lg p-4">
              <p className="text-sm text-slate-400">Tipo de vehículo</p>

              <p className="font-medium mt-2">
                {tipoVehiculo === "automovil" ? "Automóvil" : "Motocicleta"}
              </p>
            </div>

            <div className="bg-[#0c1014] rounded-lg p-4">
              <p className="text-sm text-slate-400">Espacio asignado</p>

              <p className="font-medium text-blue-400 mt-2">
                {espacioSeleccionado
                  ? espacioSeleccionado.codigo
                  : "Sin seleccionar"}
              </p>
            </div>
          </div>
        </div>

        {/* Botón de registro */}
        <button
          type="submit"
          disabled={guardando || cargando || !placa.trim() || !idEspacio}
          className="w-full sm:w-auto flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 rounded-lg px-6 py-3 font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <LogIn size={20} />

          {guardando ? "Registrando entrada..." : "Registrar entrada"}
        </button>
      </form>
    </div>
  );
}
