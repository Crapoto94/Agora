const { verifyToken } = require('./auth.service');
const store = require('./users.store');

/** Vérifie le JWT et attache req.user. */
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Authentification requise' });

  try {
    const payload = verifyToken(token);
    const user = store.findById(payload.sub);
    if (!user || !user.active) {
      return res.status(401).json({ error: 'Compte inexistant ou désactivé' });
    }
    req.user = store.sanitize(user);
    next();
  } catch (_) {
    return res.status(401).json({ error: 'Session expirée ou invalide' });
  }
}

/** Exige le rôle admin (à utiliser après requireAuth). */
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès réservé aux administrateurs' });
  }
  next();
}

module.exports = { requireAuth, requireAdmin };
