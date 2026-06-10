const repo = require('./reservations.repository');

async function listReservations(req, res) {
  const now = new Date();
  const {
    dateDebut = `${now.getFullYear()}-01-01`,
    dateFin   = `${now.getFullYear()}-12-31`,
    idSalle, idOrganisme, idStatut, idType,
    limit = '100', offset = '0',
  } = req.query;

  const result = await repo.findAll({
    dateDebut, dateFin, idSalle, idOrganisme, idStatut, idType,
    limit: parseInt(limit), offset: parseInt(offset),
  });
  res.json(result);
}

async function listEtats(req, res) {
  res.json(await repo.findEtats());
}

async function listTypes(req, res) {
  res.json(await repo.findTypes());
}

module.exports = { listReservations, listEtats, listTypes };
