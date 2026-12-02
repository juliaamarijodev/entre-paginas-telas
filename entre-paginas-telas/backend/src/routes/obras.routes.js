const express = require('express');
const obrasController = require('../controllers/obras.controller');

const router = express.Router();

router.get('/', obrasController.listar);
router.post('/', obrasController.cadastrar);

module.exports = router;