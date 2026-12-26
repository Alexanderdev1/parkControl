
import express from "express";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";

const app = express();

const origen = "https://park-control-chi.vercel.app";

const archivo = fileURLToPath(
    new URL("./abrir-caja.ps1", import.meta.url)
);

// Permitir solicitudes únicamente desde ParkControl
app.use((req, res, next) => {
    if (req.headers.origin !== origen) {
        return res.status(403).json({
            mensaje: "Origen no permitido"
        });
    }

    res.setHeader("Access-Control-Allow-Origin", origen);
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "X-ParkControl");
    res.setHeader("Access-Control-Allow-Private-Network", "true");

    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }

    next();
});

// Abrir la caja
app.post("/api/caja/abrir", (req, res) => {
    if (req.headers["x-parkcontrol"] !== "abrir-caja") {
        return res.sendStatus(403);
    }

    execFile("powershell.exe", [
        "-NoProfile",
        "-ExecutionPolicy", "RemoteSigned",
        "-File", archivo
    ], { timeout: 15000 }, (error, stdout, stderr) => {

        if (error) {
            console.error(error, stderr);

            return res.status(500).json({
                mensaje: "Error al abrir la caja"
            });
        }

        res.json({
            mensaje: "Comando de apertura enviado"
        });
    });
});

app.listen(3001, "127.0.0.1", () => {
    console.log("Servidor de caja ejecutándose");
    console.log("http://127.0.0.1:3001");
});
