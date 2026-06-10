const { Router } = require('express');
const store = require('./users.store');
const { requireAuth, requireAdmin } = require('./auth.middleware');

const router = Router();

// Toutes les routes de gestion des comptes sont réservées aux admins.
router.use(requireAuth, requireAdmin);

/**
 * @swagger
 * /api/v1/users:
 *   get:
 *     summary: Liste des comptes (admin)
 *     tags: [Users]
 */
router.get('/', (req, res) => {
  res.json(store.findAll());
});

/**
 * @swagger
 * /api/v1/users:
 *   post:
 *     summary: Création d'un compte (admin)
 *     tags: [Users]
 */
router.post('/', async (req, res) => {
  const { username, password, displayName, role } = req.body || {};
  try {
    const user = await store.create({ username, password, displayName, role });
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/v1/users/{id}:
 *   put:
 *     summary: Mise à jour d'un compte (admin)
 *     tags: [Users]
 */
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { displayName, role, active, password } = req.body || {};
  const target = store.findById(id);
  if (!target) return res.status(404).json({ error: 'Utilisateur introuvable' });

  // Empêche de se retirer à soi-même le dernier accès admin.
  const losingAdmin =
    target.role === 'admin' &&
    ((role !== undefined && role !== 'admin') || active === false);
  if (losingAdmin && store.countAdmins() <= 1) {
    return res.status(400).json({ error: 'Impossible : c’est le dernier administrateur actif' });
  }

  try {
    const user = await store.update(id, { displayName, role, active, password });
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/v1/users/{id}:
 *   delete:
 *     summary: Suppression d'un compte (admin)
 *     tags: [Users]
 */
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const target = store.findById(id);
  if (!target) return res.status(404).json({ error: 'Utilisateur introuvable' });
  if (id === req.user.id) {
    return res.status(400).json({ error: 'Vous ne pouvez pas supprimer votre propre compte' });
  }
  if (target.role === 'admin' && store.countAdmins() <= 1) {
    return res.status(400).json({ error: 'Impossible : c’est le dernier administrateur actif' });
  }
  try {
    store.remove(id);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
