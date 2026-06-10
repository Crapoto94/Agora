const { Router } = require('express');
const ctrl = require('./salles.controller');

const router = Router();

/**
 * @swagger
 * /api/v1/salles:
 *   get:
 *     summary: Liste toutes les salles
 *     tags: [Salles]
 *     responses:
 *       200:
 *         description: Liste des salles avec hiérarchie
 */
router.get('/', ctrl.listSalles);

/**
 * @swagger
 * /api/v1/salles/{id}/stats:
 *   get:
 *     summary: Statistiques d'occupation d'une salle
 *     tags: [Salles]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: dateDebut
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: dateFin
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Statistiques détaillées de la salle
 */
router.get('/:id/stats', ctrl.getSalleStats);

module.exports = router;
