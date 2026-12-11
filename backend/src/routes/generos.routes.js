const express = require('express');
const generosController = require('../controllers/generos.controller');  // caminho até o controller

const router = express.Router();

router.get('/', generosController.listar);  // qual função do controller atende essa rota?

module.exports = router;