// Pool de conexões com o MariaDB/MySQL.
// As credenciais vêm do arquivo .env (nunca do Front-End — RNF08).
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'entre_paginas_telas',
  charset: 'utf8mb4',
  dateStrings: true,     // datas voltam como texto ('2026-11-27'), sem conversão de fuso
  decimalNumbers: true,  // nota DECIMAL volta como número (9.5), não como texto ('9.5')
  waitForConnections: true,
  connectionLimit: 10,
});

module.exports = pool;
