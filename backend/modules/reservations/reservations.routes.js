const { Router } = require('express');
const ctrl = require('./reservations.controller');

const router = Router();

/**
 * @swagger
 * /api/v1/reservations:
 *   get:
 *     summary: Liste paginée des réservations avec filtres
 *     tags: [Réservations]
 *     parameters:
 *       - in: query
 *         name: dateDebut
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: dateFin
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: idSalle
 *         schema: { type: integer }
 *       - in: query
 *         name: idOrganisme
 *         schema: { type: integer }
 *       - in: query
 *         name: idStatut
 *         schema: { type: integer }
 *       - in: query
 *         name: idType
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 100 }
 *       - in: query
 *         name: offset
 *         schema: { type: integer, default: 0 }
 *     responses:
 *       200:
 *         description: Liste paginée
 */
router.get('/', ctrl.listReservations);

/** @swagger
 * /api/v1/reservations/etats:
 *   get:
 *     summary: Liste des états (référentiel)
 *     tags: [Réservations]
 */
router.get('/etats', ctrl.listEtats);

/** @swagger
 * /api/v1/reservations/types:
 *   get:
 *     summary: Liste des types de manifestation (référentiel)
 *     tags: [Réservations]
 */
router.get('/types', ctrl.listTypes);

module.exports = router;
