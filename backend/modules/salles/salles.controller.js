const repo = require('./salles.repository');

function getDateRange(req) {
  const now = new Date();
  const dateDebut = req.query.dateDebut || `${now.getFullYear()}-01-01`;
  const dateFin   = req.query.dateFin   || `${now.getFullYear()}-12-31`;
  return { dateDebut, dateFin };
}

async function listSalles(req, res) {
  const salles = await repo.findAll();
  res.json(salles);
}

async function getSalleStats(req, res) {
  const { id } = req.params;
  const { dateDebut, dateFin } = getDateRange(req);
  const [stats, mensuel, topOrg, creneaux, jours] = await Promise.all([
    repo.findStats(id, dateDebut, dateFin),
    repo.findOccupationMensuelle(id, dateDebut, dateFin),
    repo.findTopOrganismes(id, dateDebut, dateFin),
    repo.findRepartitionCreneaux(id, dateDebut, dateFin),
    repo.findRepartitionJours(id, dateDebut, dateFin),
  ]);
  res.json({ stats, mensuel, topOrganismes: topOrg, creneaux, jours });
}

module.exports = { listSalles, getSalleStats };
