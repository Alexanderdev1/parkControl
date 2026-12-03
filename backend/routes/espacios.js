import express from 'express'
import pool from '../db.js'

const router = express.Router();

//NOs permite crear rutas en un archivo independiente y luego pasarlas al principal


//Todos los espacios
router.get("/", async(req, res)=>{
    try{
        const resultado = await pool.query(
            'SELECT * FROM espacios ORDER BY codigo'
        );

        res.json(resultado.rows);;
    }catch(error){
        console.error(error);

        res.status(500).json({
            mensaje:'Error al obtener espacios'
        });
    }
})

//Espacios libres
router.get("/disponibles", async(req, res) =>{
    try{
        const resultado = await pool.query(
            "SELECT * FROM espacios WHERE estado = 'disponible' ORDER BY codigo"
        );
        res.json(resultado.rows);
    }catch(error){
        console.error(error);

        res.status(500).json({
            mensaje: 'Error al obtener los espacios libres'
        })
    }
})

//registrando nuevo espacio
router.post("/", async(req,res)=>{
    //Reciber la informacion del frontend
    const { codigo } = req.body;

    //validamos que el codigo sea valido
    if(typeof codigo !== "string" || !codigo.trim()){
        return res.status(400).json({
            mensaje: "El codigo es obligatorio"
        });
    }

    const codigoEspacio = codigo.trim().toLocaleUpperCase();

    if(codigoEspacio.length > 10){
        return res.status(400).json({
            mensaje: "Elcodgio no puede superar lso 10 caracteres"
        })
    }

    try{
        const resultado = await pool.query(
            //
            'INSERT INTO espacios (codigo) VALUES ($1) RETURNING *',
            [codigoEspacio]
        );

        res.status(201).json({
            mensaje: 'Espacio registrado',
            espacio: resultado.rows[0]
        });
    }catch (error){
        console.error(error);

        //Manda una alerta que nos dice que ese dato ya esta repetido pro eso el codigo 23505
        if(error.code === "23505"){
            return res.status(409).json({
                mensaje: 'El codigo del espacio ya existe'
            })
        }

        res.status(500).json({
            mensaje: "Error al registar"
        })
    }
})

export default router;