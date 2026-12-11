const express = require('express');
const registrosController = require('../controllers/registros.controller');

const router = express.Router();

router.put('/:id', registrosController.atualizar);
router.delete('/:id', registrosController.excluir);

module.exports = router;