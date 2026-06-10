const repo = require('./kpi.repository');

function getDateRange(req) {
  const now = new Date();
  const dateDebut = req.query.dateDebut || `${now.getFullYear()}-01-01`;
  const dateFin   = req.query.dateFin   || `${now.getFullYear()}-12-31`;
  return { dateDebut, dateFin };
}

async function dashboard(req, res) {
  const { dateDebut, dateFin } = getDateRange(req);
  const data = await repo.getDashboard(dateDebut, dateFin);
  res.json(data);
}

async function occupationSalles(req, res) {
  const { dateDebut, dateFin } = getDateRange(req);
  const data = await repo.getOccupationSalles(dateDebut, dateFin);
  res.json(data);
}

module.exports = { dashboard, occupationSalles };
