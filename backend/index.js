import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool from './db.js';
import espaciosRoutes from './routes/espacios.js'
import entradasRoutes from './routes/entradas.js'
import salidasRoutes from './routes/salidas.js'
import dashboardRoutes from './routes/dashboard.js'
import historialRoutes from './routes/historial.js'
import excelRoutes from './routes/excel.js'
import pagosRoutes from "./routes/pagos.js";
import comprobantesRoutes from "./routes/comprobantes.js";
import cajaRoutes from "./routes/caja.js";

dotenv.config();

const app= express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());



//llamamos las rutas
app.use("/api/espacios", espaciosRoutes)
app.use("/api/entradas", entradasRoutes)
app.use("/api/salidas", salidasRoutes)
app.use("/api/dashboard", dashboardRoutes)
app.use("/api/historial", historialRoutes)
app.use("/api/excel", excelRoutes)
app.use("/api/pagos", pagosRoutes);
app.use("/api/comprobantes", comprobantesRoutes);
app.use("/api/caja", cajaRoutes);


//Esta es nuestra ruta principald
app.get("/", (req, res) =>{
    res.json({
        mensaje: "API FUNCIONANDO DE PARKCONTROL"
    })
})

//Comprobando si esta haciendo conexion
app.get("/api/conexion", async(req,res)=>{
    try{
        const resultado = await pool.query(
            "SELECT NOW() AS fecha"
        );
        res.json({
            mensaje:'Conexion bien',
            fecha: resultado.rows[0].fecha
        });
    }catch(error){
        console.error(error);
        res.status(500).json({
            mensaje: 'Hay un error de conexio ncon postgres'
        });
    }
})


app.listen(PORT, ()=>{
    console.log(`Servidor esta enn http:\\localhost:${PORT}`);
});