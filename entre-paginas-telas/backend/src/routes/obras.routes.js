const express = require('express');
const obrasController = require('../controllers/obras.controller');

const router = express.Router();

router.get('/', obrasController.listar);
router.get('/:id', obrasController.buscar);
router.post('/', obrasController.cadastrar);
router.put('/:id', obrasController.atualizar);

module.exports = router;