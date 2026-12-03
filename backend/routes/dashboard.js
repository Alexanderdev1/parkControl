import express from 'express'
import pool from '../db.js'

const router = express.Router();

router.get("/", async(req, res)=>{
    try{
        const tootal = await pool.query(
            'SELECT COUNT(*) FROM espacios'
        );

        //espacio disponibles
        const disponibles = await pool.query(
            "SELECT COUNT(*) FROM espacios WHERE estado = 'disponible'"
        );

        const ocupados = await pool.query(
            "SELECT COUNT(*) FROM espacios WHERE estado = 'ocupado'"
        );

        const entradas = await pool.query(
            `SELECT COUNT(*) FROM registros WHERE fecha_entrada::DATE = CURRENT_DATE`
        );

        const salidas = await pool.query(
            `SELECT COUNT(*) FROM registros WHERE fecha_salida::DATE = CURRENT_DATE`
        );

        res.json({
            total_espacios:Number(tootal.rows[0].count),
            disponibles:Number(disponibles.rows[0].count),
            ocupados:Number(ocupados.rows[0].count),
            entradas_hoy:Number(entradas.rows[0].count),
            salidas_hoy:Number(salidas.rows[0].count)
        })

    } catch (error){
        console.error(error);

        res.status(500).json({
            mensaje: 'Error al obtener la estadisticas'
        })
    }
})


export default router;