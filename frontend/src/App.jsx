import { Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Espacios from "./pages/Espacios";
import Entradas from "./pages/Entradas";
import Salidas from "./pages/Salidas";
import Pagos from './pages/Pagos'
import Historial from "./pages/Historial";

export default function App() {
  return (
    <div className="min-h-screen bg-[#0c1014] text-slate-100 font-sans flex flex-col md:flex-row">
      <Sidebar />

      <div className="flex-1 min-w-0">
        {/* Encabezado */}
        <header className="flex items-center justify-between gap-3 px-5 py-5 md:px-8 border-b border-[#28313b]">
          <p className="text-sm text-slate-400">Panel de administración</p>

          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>

            <span className="text-sm text-slate-400">ParkControl</span>
          </div>
        </header>

        {/* Contenido de las páginas */}
        <main className="p-5 md:p-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/espacios" element={<Espacios />} />
            <Route path="/entradas" element={<Entradas />} />
            <Route path="/salidas" element={<Salidas />} />
            <Route path="/pagos" element={<Pagos />} />
            <Route path="/historial" element={<Historial />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
