import express from "express";
import { spawnSync } from "node:child_process";

const router = express.Router();

// Abrir caja registradora
router.post("/abrir", (req, res) => {
    try {
        const comando = Buffer.from([
            0x1B, 0x70, 0x00, 0x19, 0xFA
        ]);

        const resultado = spawnSync(
            "lp",
            ["-d", "POS-80", "-o", "raw"],
            {
                input: comando,
                timeout: 5000
            }
        );

        if (resultado.status !== 0) {
    console.log("Estado:", resultado.status);
    console.log("Error:", resultado.error);
    console.log("Detalle:", resultado.stderr?.toString());

    throw new Error("No se pudo enviar el comando");
}

        res.json({
            mensaje: "Comando de apertura enviado correctamente"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: "Error al abrir la caja registradora"
        });
    }
});

export default router;