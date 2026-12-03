import { useState, useEffect } from "react";
import { Plus, X, LayoutGrid, CircleCheck, CarFront } from "lucide-react";
import { API_URL } from "../api";
import EspacioCard from "../components/EspacioCard";
import Tarjeta from "../components/Targeta.jsx";

export default function Espacios() {
  const [espacios, setEspacios] = useState([]);
  const [codigo, setCodigo] = useState("");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  // Obtener todos los espacios
  async function obtenerEspacios() {
    setCargando(true);
    setError("");

    try {
      const respuesta = await fetch(`${API_URL}/espacios`);
      if (!respuesta.ok) {
        throw new Error("Error al obtener los espacios");
      }

      const datos = await respuesta.json();

      setEspacios(datos);
    } catch (error) {
      setError("No se pudieron cargar los espacios.");
      console.error(error);
    } finally {
      setCargando(false);
    }
  }

  // Cargar los espacios
  useEffect(() => {
    obtenerEspacios();
  }, []);

  // Registrar un nuevo espacio
  async function registrarEspacio(evento) {
    evento.preventDefault();
    setError("");
    setMensaje("");

    if (!codigo.trim()) {
      setError("Debes ingresar el código del espacio.");
      return;
    }

    setGuardando(true);

    try {
      const respuesta = await fetch(`${API_URL}/espacios`, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          codigo: codigo.trim().toUpperCase(),
        }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje);
      }

      setMensaje(datos.mensaje);
      setCodigo("");
      setMostrarFormulario(false);

      // Actualizar los espacios
      await obtenerEspacios();
    } catch (error) {
      setError(error.message);
    } finally {
      setGuardando(false);
    }
  }

  // Calcular la cantidad de espacios
  const disponibles = espacios.filter(
    (espacio) => espacio.estado === "disponible",
  ).length;

  const ocupados = espacios.filter(
    (espacio) => espacio.estado === "ocupado",
  ).length;

  return (
    <div className="space-y-8">
      {/* Encabezado */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Espacios</h1>

          <p className="text-slate-400 mt-2">
            Gestiona los puestos del parqueadero.
          </p>
        </div>

        <button
          onClick={() => {
            setMostrarFormulario(true);
            setError("");
            setMensaje("");
          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-3 rounded-lg cursor-pointer"
        >
          <Plus size={20} />
          Nuevo espacio
        </button>
      </div>

      {/* Mensaje de éxito */}
      {mensaje && (
        <div className="bg-green-500/10 border border-green-500/30 text-green-400 rounded-lg p-4">
          {mensaje}
        </div>
      )}

      {/* Mensaje de error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-4">
          {error}
        </div>
      )}

      {/* Formulario de registro */}
      {mostrarFormulario && (
        <div className="bg-[#151b22] border border-[#28313b] rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">Registrar nuevo espacio</h2>

            <button
              disabled={guardando}
              onClick={() => {
                setMostrarFormulario(false);
                setCodigo("");
                setError("");
              }}
              className="text-slate-400 hover:text-white cursor-pointer"
              aria-label="Cerrar formulario"
            >
              <X size={22} />
            </button>
          </div>

          <form onSubmit={registrarEspacio} className="space-y-5">
            <div className="max-w-md">
              <label
                htmlFor="codigo"
                className="block text-sm text-slate-300 mb-2"
              >
                Código del espacio
              </label>

              <input
                id="codigo"
                type="text"
                placeholder="Ej. P11"
                value={codigo}
                maxLength={10}
                required
                disabled={guardando}
                onChange={(evento) =>
                  setCodigo(evento.target.value.toUpperCase())
                }
                className="w-full bg-[#0c1014] border border-[#28313b] rounded-lg px-4 py-3 outline-none focus:border-blue-500 placeholder:text-slate-600"
              />

              <p className="text-xs text-slate-500 mt-2">
                Ingresa un código único para identificar el espacio.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={guardando}
                className="bg-blue-600 hover:bg-blue-700 px-5 py-3 rounded-lg cursor-pointer disabled:opacity-50"
              >
                {guardando ? "Guardando..." : "Guardar espacio"}
              </button>

              <button
                type="button"
                disabled={guardando}
                onClick={() => {
                  setMostrarFormulario(false);
                  setCodigo("");
                  setError("");
                }}
                className="border border-[#28313b] hover:bg-slate-800 px-5 py-3 rounded-lg cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {cargando ? (
        <p className="text-slate-400">Cargando espacios...</p>
      ) : (
        <>
          {/* Tarjetas de resumen */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Tarjeta
              titulo="Total espacios"
              valor={espacios.length}
              icono={LayoutGrid}
              color="bg-blue-500/10 text-blue-400"
            />

            <Tarjeta
              titulo="Disponibles"
              valor={disponibles}
              icono={CircleCheck}
              color="bg-green-500/10 text-green-400"
            />

            <Tarjeta
              titulo="Ocupados"
              valor={ocupados}
              icono={CarFront}
              color="bg-red-500/10 text-red-400"
            />
          </div>

          {/* Espacios del parqueadero */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
              <h2 className="text-xl font-semibold">Puestos del parqueadero</h2>

              <div className="flex gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-400"></span>
                  <span className="text-slate-400">Disponible</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-400"></span>
                  <span className="text-slate-400">Ocupado</span>
                </div>
              </div>
            </div>

            {espacios.length === 0 ? (
              <div className="bg-[#151b22] border border-[#28313b] rounded-xl p-8 text-center text-slate-400">
                No hay espacios para mostrar.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {espacios.map((espacio) => (
                  <EspacioCard key={espacio.id_espacio} espacio={espacio} />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
