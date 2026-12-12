const express = require('express');
const painelController = require('../controllers/painel.controller');

const router = express.Router();

router.get('/', painelController.resumo);

module.exports = router;