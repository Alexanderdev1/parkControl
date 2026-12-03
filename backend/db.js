import "dotenv/config";
import pg from "pg";

if (!process.env.DB_URL) {
  throw new Error("La variable DB_URL no está configurada");
}

const pool = new pg.Pool({
  connectionString: process.env.DB_URL
});


/*
import pg from "pg";
import "dotenv/config";

const pool = new pg.Pool({
  connectionString: process.env.DB_URL
});


import pg from 'pg';
import dotenv from 'dotenv'

dotenv.config();

const {Pool} = pg;




const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
})

*/

export default pool;