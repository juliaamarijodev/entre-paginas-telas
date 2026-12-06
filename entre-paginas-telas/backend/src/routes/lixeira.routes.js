const express = require('express');
const lixeiraController = require('../controllers/lixeira.controller');

const router = express.Router();

router.get('/', lixeiraController.listar);
router.put('/:id/restaurar', lixeiraController.restaurar);
router.delete('/:id', lixeiraController.excluirDefinitivamente);

module.exports = router;