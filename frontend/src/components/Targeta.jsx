export default function Tarjeta({ titulo, valor, icono: Icono, color }) {
    return (
        <div className="bg-[#151b22] border border-[#28313b] rounded-xl p-5">

            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
                <Icono size={22} />
            </div>

            <p className="text-sm text-slate-400 mt-4">
                {titulo}
            </p>

            <h2 className="text-3xl font-semibold mt-2">
                {valor}
            </h2>

        </div>
    );
}
