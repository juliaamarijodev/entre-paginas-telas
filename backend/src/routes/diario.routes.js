const express = require('express');
const diarioController = require('../controllers/diario.controller');

const router = express.Router();

router.get('/', diarioController.listar);

module.exports = router;