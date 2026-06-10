const path = require('path');
const fs = require('fs');

/**
 * Dossier des fichiers mutables (config DB, comptes, secret JWT).
 * Par défaut : racine du backend (compatibilité). En Docker, on définit
 * DATA_DIR=/app/data monté sur un volume pour persister entre rebuilds.
 */
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..');

function dataFile(name) {
  if (process.env.DATA_DIR && !fs.existsSync(DATA_DIR)) {
    try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch (_) {}
  }
  return path.join(DATA_DIR, name);
}

module.exports = { DATA_DIR, dataFile };
