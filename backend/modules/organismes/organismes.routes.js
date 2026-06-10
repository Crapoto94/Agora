const { Router } = require('express');
const ctrl = require('./organismes.controller');

const router = Router();

router.get('/', ctrl.listOrganismes);
router.get('/:id/stats', ctrl.getOrganismeStats);

module.exports = router;
