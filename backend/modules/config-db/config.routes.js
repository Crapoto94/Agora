const { Router } = require('express');
const { loadConfig, saveConfig, testConnection, resetPool } = require('../../config/db');

const router = Router();

router.get('/', (req, res) => {
  const cfg = loadConfig();
  res.json({ server: cfg.server, port: cfg.port, database: cfg.database, user: cfg.user });
});

router.post('/', async (req, res) => {
  const { server, port, database, user, password } = req.body;
  if (!server || !database || !user) {
    return res.status(400).json({ error: 'Paramètres manquants (server, database, user)' });
  }
  const cfg = { server, port: parseInt(port) || 1433, database, user, password: password || '' };
  try {
    await testConnection(cfg);
    saveConfig(cfg);
    await resetPool();
    res.json({ ok: true, message: 'Configuration sauvegardée et connexion testée avec succès' });
  } catch (err) {
    res.status(400).json({ error: `Connexion échouée : ${err.message}` });
  }
});

router.post('/test', async (req, res) => {
  const { server, port, database, user, password } = req.body;
  try {
    const result = await testConnection({ server, port: parseInt(port) || 1433, database, user, password: password || '' });
    res.json(result);
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

module.exports = router;
