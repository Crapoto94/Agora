const repo = require('./organismes.repository');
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
  const dt = new Date(d);
  return dt.toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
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

/** Toutes les réservations d'un organisme (tous états). */
async function getOrganismeReservations(req, res) {
  const { id } = req.params;
  const { dateDebut, dateFin } = getDateRange(req);
  const rows = await repo.findReservations(id, dateDebut, dateFin);
  res.json(rows);
}

/** Export Excel de la liste des organismes (période + recherche courantes). */
async function exportOrganismes(req, res) {
  const { dateDebut, dateFin } = getDateRange(req);
  const { search = '' } = req.query;
  const rows = await repo.findAllForExport(dateDebut, dateFin, search);

  const columns = [
    { header: 'Organisme', key: 'nom', width: 40 },
    { header: 'Ville', key: 'ville', width: 18 },
    { header: 'Email', key: 'email', width: 28 },
    { header: 'Téléphone', key: 'tel', width: 16 },
    { header: 'Manifestations', key: 'nbManifestations', width: 16 },
    { header: 'Événements', key: 'nbEvenements', width: 14 },
    { header: 'Heures réservées', key: 'heures', width: 16 },
    { header: 'Dernière réservation', key: 'derniere', width: 20 },
  ];
  const data = rows.map(r => ({
    nom: r.nom, ville: r.ville, email: r.email, tel: r.tel,
    nbManifestations: r.nbManifestations, nbEvenements: r.nbEvenements,
    heures: Math.round(r.heures || 0),
    derniere: r.derniereReservation ? new Date(r.derniereReservation).toLocaleDateString('fr-FR') : '',
  }));

  const buffer = await buildWorkbook('Organismes', columns, data, {
    title: `Organismes — du ${dateDebut} au ${dateFin}`,
  });
  sendWorkbook(res, buffer, `organismes_${dateDebut}_${dateFin}.xlsx`);
}

/** Export Excel des réservations d'un organisme (tous états). */
async function exportOrganismeReservations(req, res) {
  const { id } = req.params;
  const { dateDebut, dateFin } = getDateRange(req);
  const [stats, rows] = await Promise.all([
    repo.findStats(id, dateDebut, dateFin),
    repo.findReservations(id, dateDebut, dateFin),
  ]);
  const nomOrg = stats?.stats?.nom || `Organisme ${id}`;

  const columns = [
    { header: 'Libellé', key: 'libelle', width: 38 },
    { header: 'Salle', key: 'salle', width: 26 },
    { header: 'Début', key: 'debut', width: 18 },
    { header: 'Fin', key: 'fin', width: 18 },
    { header: 'Durée (min)', key: 'duree', width: 12 },
    { header: 'Participants', key: 'pax', width: 12 },
    { header: 'Statut', key: 'statut', width: 14 },
    { header: 'Type', key: 'type', width: 22 },
  ];
  const data = rows.map(r => ({
    libelle: r.libelle, salle: r.salle,
    debut: fmtDate(r.dateDebut), fin: fmtDate(r.dateFin),
    duree: r.dureeMinutes, pax: r.pax,
    statut: r.statut, type: r.typeManif,
  }));

  const buffer = await buildWorkbook('Réservations', columns, data, {
    title: `${nomOrg} — réservations du ${dateDebut} au ${dateFin}`,
  });
  const safe = nomOrg.replace(/[^a-z0-9]+/gi, '_').substring(0, 40);
  sendWorkbook(res, buffer, `reservations_${safe}_${dateDebut}_${dateFin}.xlsx`);
}

module.exports = {
  listOrganismes, getOrganismeStats, getOrganismeReservations,
  exportOrganismes, exportOrganismeReservations,
};
