import { useState, useEffect } from "react";
import { API_URL } from "../api";
import { Link } from "react-router-dom";
import {
  LayoutGrid,
  CircleCheck,
  CarFront,
  LogIn,
  LogOut,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import Tarjeta from "../components/Targeta.jsx";

export default function Dashboard() {
  const [datos, setDatos] = useState({
    total_espacios: 0,
    disponibles: 0,
    ocupados: 0,
    entradas_hoy: 0,
    salidas_hoy: 0,
  });

  const [cargandom, setCargando] = useState(true);
  const [error, setError] = useState("");

  //obteniendo estadisticas del backend
  async function obtenerDatos() {
    setCargando(true);
    setError("");

    try {
      const respuesta = await fetch(`${API_URL}/dashboard`);

      if (!respuesta.ok) {
        throw new Error("Error al obtener las estadisticas");
      }

      const resultado = await respuesta.json();
      setDatos(resultado);

    } catch (error) {

      setError("No se pudo cargar la infroamciuon");
      console.error(error);

    } finally {

      setCargando(false);
    }
  }

  //Cargando los datos al abrir la apgina
  useEffect(() => {
    obtenerDatos();
  },[]);

  //calcular el porcentaje
  const porcentaje = datos.total_espacios > 0 ? Math.round((datos.ocupados / datos.total_espacios) * 100): 0;

  return (
    <div className="space-y-8">
      {/**encabezado */}
      <div className="flex flex-wrap it6ems-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Dashboard</h1>
          <p className="text-slate-400 mt-2">Resumen general del parqueadero</p>
        </div>
        <button
          onClick={obtenerDatos}
          disabled={cargandom}
          className="flex items-center gap-2 bg[#151b22] border border-[#28313b] px-4 py-2.5 rounded-lg hover:bg-slate-800 cursor-pointer disabled:opacity-50">
          <RefreshCw size={16} />
          {cargandom ? "Cargando..." : "Actualizar"}
        </button>
      </div>

      {/**mensaje de error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-lg">
          {error}
        </div>
      )}
      {cargandom ? (
        <p className="text-slate-400">Cargando Estadisticas --</p>
      ) : (
        !error && (
          <>
            {/**Targetas de estadiscticas*/}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
              <Tarjeta
                titulo="Total espacios"
                valor={datos.total_espacios}
                icono={LayoutGrid}
                color="bg-blue-500/10 text-blue-400"
              />
              <Tarjeta
                titulo="Disponibles"
                valor={datos.disponibles}
                icono={CircleCheck}
                color="bg-blue-500/10 text-blue-400"
              />
              <Tarjeta
                titulo="Ocupados"
                valor={datos.ocupados}
                icono={CarFront}
                color="bg-blue-500/10 text-blue-400"
              />
              <Tarjeta
                titulo="Entradas hoy"
                valor={datos.entradas_hoy}
                icono={LogIn}
                color="bg-blue-500/10 text-blue-400"
              />
              <Tarjeta
                titulo="Salidas hoy"
                valor={datos.salidas_hoy}
                icono={LogOut}
                color="bg-blue-500/10 text-blue-400"
              />
            </div>

            {/**ocupacion del parqueadero */}
            <div className="bg-[#151b22] border border-[#28313b] rounded-xl p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold">
                    Ocupación del parqueadero
                  </h2>

                  <p className="text-sm text-slate-400 mt-1">
                    Estado actual de los espacios
                  </p>
                </div>

                <span className="text-3xl font-semibold text-blue-400">
                  {porcentaje}%
                </span>
              </div>

              {/* Barra de ocupación */}
              <progress
                value={datos.ocupados}
                max={datos.total_espacios || 1}
                aria-label="Ocupación del parqueadero"
                className="w-full h-3 mt-6 appearance-none overflow-hidden rounded-full bg-slate-800 [&::-webkit-progress-bar]:bg-slate-800 [&::-webkit-progress-value]:bg-blue-500 [&::-moz-progress-bar]:bg-blue-500"
              />

              <div className="flex flex-wrap justify-between gap-3 mt-4">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-green-400"></span>

                  <p className="text-sm text-slate-400">
                    {datos.disponibles} disponibles
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-400"></span>

                  <p className="text-sm text-slate-400">
                    {datos.ocupados} ocupados
                  </p>
                </div>
              </div>
            </div>
          </>
        )
      )}

      {/**Accesos rapidos */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Accesos rápidos</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link to="/entradas" className="flex items-center gap-3 bg-blue-600 hover:bg-blue-700 rounded-xl p-5">

            <LogIn size={22} />

            <span className="font-medium">Registrar entrada</span>

            <ArrowRight size={18} className="ml-auto" />
          </Link>

          <Link to="/salidas" className="flex items-center gap-3 bg-[#151b22] border border-[#28313b] hover:bg-slate-800 rounded-xl p-5">
            <LogOut size={22} />

            <span className="font-medium">Registrar salida</span>

            <ArrowRight size={18} className="ml-auto" />
          </Link>
        </div>
      </div>
    </div>
  );
}
