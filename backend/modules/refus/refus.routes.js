const { Router } = require('express');
const ctrl = require('./refus.controller');

const router = Router();

/**
 * @swagger
 * /api/v1/refus/stats:
 *   get:
 *     summary: Statistiques des manifestations refusées (top organismes, salles, période…)
 *     tags: [Refus]
 *     parameters:
 *       - in: query
 *         name: dateDebut
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: dateFin
 *         schema: { type: string, format: date }
 */
router.get('/stats', ctrl.stats);

/**
 * @swagger
 * /api/v1/refus/export:
 *   get:
 *     summary: Export Excel du détail des manifestations refusées
 *     tags: [Refus]
 */
router.get('/export', ctrl.exportRefus);

module.exports = router;
