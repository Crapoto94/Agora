const repo = require('./organismes.repository');

function getDateRange(req) {
  const now = new Date();
  return {
    dateDebut: req.query.dateDebut || `${now.getFullYear()}-01-01`,
    dateFin:   req.query.dateFin   || `${now.getFullYear()}-12-31`,
  };
}

async function listOrganismes(req, res) {
  const { dateDebut, dateFin } = getDateRange(req);
  const { search = '', limit = '50', offset = '0' } = req.query;
  const result = await repo.findAll(dateDebut, dateFin, search, parseInt(limit), parseInt(offset));
  res.json(result);
}

async function getOrganismeStats(req, res) {
  const { id } = req.params;
  const { dateDebut, dateFin } = getDateRange(req);
  const data = await repo.findStats(id, dateDebut, dateFin);
  res.json(data);
}

module.exports = { listOrganismes, getOrganismeStats };
