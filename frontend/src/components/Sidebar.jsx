import { NavLink } from 'react-router-dom'
import { LayoutDashboard,LayoutGrid, LogIn,LogOut, History, ParkingSquare, Menu, X, Wallet } from 'lucide-react'
import { useState } from 'react'


export default function Sidebar(){
    const [menuAbierto, setMenuAbierto] = useState(false)

    //opciones de menu
    const opciones = [
        {nombre: "Dasboard", ruta: "/", icono:LayoutDashboard},
        {nombre: "Espacios", ruta: "/espacios", icono:LayoutGrid},
        {nombre: "Entradas", ruta: "/entradas", icono:LogIn},
        {nombre: "Salidas", ruta: "/salidas", icono:LogOut},
        {nombre: "Pagos", ruta: "/pagos", icono:Wallet},
        {nombre: "Historial", ruta: "/historial", icono:History}
    ];

    return(
        <aside className="w-full border-b border-[#28313b] bg-[#11161c] md:sticky md:top-0 md:h-screen md:w-64 md:border-b-0 md:border-r md:shrink-0 flex flex-col p-5">
            {/* Logo */}
            <div className='flex items-center gap-3'>
                <div className='bg-blue-600 p-2.5 rounded-xl'>
                    <ParkingSquare size={26}/>
                </div>
            

                <div>
                    <h1 className='text-lg font-semibold'>ParkCOntrol</h1>
                    <p className='text-xs text-slate-400'>Gestion de parqueadero</p>
                </div>

                {/** bOTON DE MENU */}
                <button type='button' aria-label='Abrir o crerrar Menu' aria-expanded={menuAbierto} className='ml-auto md:hidden' onClick={()=> setMenuAbierto(!menuAbierto)}>
                    {menuAbierto ? <X />: <Menu/>}
                </button>
            </div>
            
            {/* Navegación */}
            <nav className={`${menuAbierto ? "flex" : "hidden"} md:flex flex-col gap-2 mt-10`}>

                <p className="text-xs font-medium text-slate-500 mb-3">
                    MENÚ PRINCIPAL
                </p>

                {opciones.map((opcion) => {
                    const Icono = opcion.icono;

                    return (
                        <NavLink key={opcion.ruta} to={opcion.ruta} end onClick={() => setMenuAbierto(false)}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-4 py-3 rounded-lg text-sm ${
                                    isActive
                                        ? "bg-blue-500/15 text-blue-400"
                                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                                }`
                            }
                        >
                            <Icono size={20} />

                            {opcion.nombre}
                        </NavLink>
                    );
                })}

            </nav>

            {/* Parte inferior */}
            <div className="hidden md:block mt-auto border-t border-[#28313b] pt-5">
                <p className="text-sm text-slate-400">
                    ParkControl v1.0
                </p>

                <p className="text-xs text-slate-500 mt-1">
                    Proyecto académico
                </p>
            </div>

        </aside>
    )
}