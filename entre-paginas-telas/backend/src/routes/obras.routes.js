const express = require('express');
const obrasController = require('../controllers/obras.controller');  // caminho até o controller

const router = express.Router();

router.get('/', obrasController.listar);  // qual função do controller atende essa rota?

module.exports = router;