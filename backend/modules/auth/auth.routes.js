const { Router } = require('express');
const store = require('./users.store');
const { signToken } = require('./auth.service');
const { requireAuth } = require('./auth.middleware');

const router = Router();

/**
 * @swagger
 * /api/v1/auth/login:
 *   post:
 *     summary: Authentification par identifiant / mot de passe
 *     tags: [Auth]
 *     responses:
 *       200: { description: Token JWT et profil utilisateur }
 *       401: { description: Identifiants invalides }
 */
router.post('/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Identifiant et mot de passe requis' });
  }
  const user = await store.verifyPassword(username, password);
  if (!user) {
    return res.status(401).json({ error: 'Identifiant ou mot de passe incorrect' });
  }
  const token = signToken(user);
  res.json({ token, user: store.sanitize(user) });
});

/**
 * @swagger
 * /api/v1/auth/me:
 *   get:
 *     summary: Profil de l'utilisateur connecté
 *     tags: [Auth]
 */
router.get('/me', requireAuth, (req, res) => {
  res.json(req.user);
});

/**
 * @swagger
 * /api/v1/auth/change-password:
 *   post:
 *     summary: Changement de son propre mot de passe
 *     tags: [Auth]
 */
router.post('/change-password', requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Mot de passe actuel et nouveau requis' });
  }
  const ok = await store.verifyPassword(req.user.username, currentPassword);
  if (!ok) return res.status(400).json({ error: 'Mot de passe actuel incorrect' });
  try {
    await store.update(req.user.id, { password: newPassword });
    res.json({ ok: true, message: 'Mot de passe mis à jour' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
