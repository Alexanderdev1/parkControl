import { CarFront } from "lucide-react";

export default function EspacioCard({ espacio }) {

    const disponible = espacio.estado === "disponible";

    return (
        <div className={`rounded-xl border p-6 flex flex-col items-center gap-4 ${
            disponible
                ? "bg-green-500/5 border-green-500/25"
                : "bg-red-500/5 border-red-500/25"
        }`}>

            <h2 className="text-lg font-semibold">
                {espacio.codigo}
            </h2>

            <CarFront
                size={42}
                strokeWidth={1.5}
                className={disponible ? "text-green-400" : "text-red-400"}
            />

            <div className={`flex items-center gap-2 text-sm ${
                disponible ? "text-green-400" : "text-red-400"
            }`}>

                <span className={`w-2 h-2 rounded-full ${
                    disponible ? "bg-green-400" : "bg-red-400"
                }`}></span>

                {disponible ? "Disponible" : "Ocupado"}

            </div>

        </div>
    );
}
