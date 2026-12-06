const express = require('express');
const obrasController = require('../controllers/obras.controller');
const bibliotecaController = require('../controllers/biblioteca.controller');
const acompanhamentosController = require('../controllers/acompanhamentos.controller');
const registrosController = require('../controllers/registros.controller');
const avaliacoesController = require('../controllers/avaliacoes.controller');
const lixeiraController = require('../controllers/lixeira.controller');

const router = express.Router();

router.get('/', bibliotecaController.listar);
router.get('/:id', obrasController.buscar);
router.post('/', obrasController.cadastrar);
router.put('/:id', obrasController.atualizar);
router.delete('/:id', lixeiraController.enviar);

router.put('/:id/acompanhamento', acompanhamentosController.atualizar);
router.put('/:id/favorito', acompanhamentosController.definirFavorito);

router.get('/:id/registros', registrosController.listarPorObra);
router.post('/:id/registros', registrosController.criar);

router.get('/:id/avaliacao', avaliacoesController.buscar);
router.put('/:id/avaliacao', avaliacoesController.salvar);
router.delete('/:id/avaliacao', avaliacoesController.excluir);

module.exports = router;