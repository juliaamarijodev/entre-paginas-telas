const express = require('express');
const obrasController = require('../controllers/obras.controller');
const acompanhamentosController = require('../controllers/acompanhamentos.controller');

const router = express.Router();

router.get('/', obrasController.listar);
router.get('/:id', obrasController.buscar);
router.post('/', obrasController.cadastrar);
router.put('/:id', obrasController.atualizar);

router.put('/:id/acompanhamento', acompanhamentosController.atualizar);
router.put('/:id/favorito', acompanhamentosController.definirFavorito);

module.exports = router;