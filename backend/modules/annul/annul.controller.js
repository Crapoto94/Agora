const repo = require('./annul.repository');
const { buildWorkbook, sendWorkbook } = require('../_shared/xlsx');

function getDateRange(req) {
  const now = new Date();
  return {
    dateDebut: req.query.dateDebut || `${now.getFullYear()}-01-01`,
    dateFin:   req.query.dateFin   || `${now.getFullYear()}-12-31`,
  };
}

function fmtDate(d) {
  if (!d) return '';
  return new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

async function stats(req, res) {
  const { dateDebut, dateFin } = getDateRange(req);
  res.json(await repo.getStats(dateDebut, dateFin));
}

async function exportAnnuls(req, res) {
  const { dateDebut, dateFin } = getDateRange(req);
  const rows = await repo.findAnnuls(dateDebut, dateFin);

  const columns = [
    { header: 'Libellé', key: 'libelle', width: 38 },
    { header: 'Organisme', key: 'organisme', width: 34 },
    { header: 'Salle', key: 'salle', width: 26 },
    { header: 'Début', key: 'debut', width: 18 },
    { header: 'Fin', key: 'fin', width: 18 },
    { header: 'Durée (min)', key: 'duree', width: 12 },
    { header: 'Type', key: 'type', width: 22 },
  ];
  const data = rows.map(r => ({
    libelle: r.libelle, organisme: r.organisme, salle: r.salle,
    debut: fmtDate(r.dateDebut), fin: fmtDate(r.dateFin),
    duree: r.dureeMinutes, type: r.typeManif,
  }));

  const buffer = await buildWorkbook('Manifestations annulées', columns, data, {
    title: `Manifestations annulées — du ${dateDebut} au ${dateFin}`,
  });
  sendWorkbook(res, buffer, `annulees_${dateDebut}_${dateFin}.xlsx`);
}

module.exports = { stats, exportAnnuls };
