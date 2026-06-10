const { Router } = require('express');
const ctrl = require('./kpi.controller');

const router = Router();

/**
 * @swagger
 * /api/v1/kpi/dashboard:
 *   get:
 *     summary: KPIs du tableau de bord principal
 *     tags: [KPI]
 *     parameters:
 *       - in: query
 *         name: dateDebut
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: dateFin
 *         schema: { type: string, format: date }
 *     responses:
 *       200:
 *         description: Ensemble des KPIs
 */
router.get('/dashboard', ctrl.dashboard);

/**
 * @swagger
 * /api/v1/kpi/occupation-salles:
 *   get:
 *     summary: Occupation de toutes les salles sur une période
 *     tags: [KPI]
 */
router.get('/occupation-salles', ctrl.occupationSalles);

module.exports = router;
