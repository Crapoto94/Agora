const { Router } = require('express');
const ctrl = require('./organismes.controller');

const router = Router();

router.get('/', ctrl.listOrganismes);
router.get('/export', ctrl.exportOrganismes);
router.get('/:id/stats', ctrl.getOrganismeStats);
router.get('/:id/reservations', ctrl.getOrganismeReservations);
router.get('/:id/reservations/export', ctrl.exportOrganismeReservations);

module.exports = router;
