const { Router } = require('express');
const ctrl = require('./annul.controller');

const router = Router();

/**
 * @swagger
 * /api/v1/annul/stats:
 *   get:
 *     summary: Statistiques des manifestations annulées (top organismes, salles, période…)
 *     tags: [Annulations]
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
 * /api/v1/annul/export:
 *   get:
 *     summary: Export Excel du détail des manifestations annulées
 *     tags: [Annulations]
 */
router.get('/export', ctrl.exportAnnuls);

module.exports = router;
