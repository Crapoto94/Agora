const { db } = require('../../config/db');

async function findAll({ dateDebut, dateFin, idSalle, idOrganisme, idStatut, idType, limit = 100, offset = 0 }) {
  const where = [
    `e.M02_DATE_DEBUT >= '${dateDebut}'`,
    `e.M02_DATE_DEBUT <= '${dateFin}'`,
  ];
  if (idSalle)    where.push(`lm.M10_ID_LIEUX_M07 = ${idSalle}`);
  if (idOrganisme) where.push(`m.M14_ID_ORGANISME_G09 = ${idOrganisme}`);
  if (idStatut)   where.push(`e.M02_ETAT_M21 = ${idStatut}`);
  if (idType)     where.push(`m.M14_TYPE_MAN1_M27 = ${idType}`);

  const whereClause = where.join(' AND ');

  const [rows, countRow] = await Promise.all([
    db.all(`
      SELECT
        e.M02_ID as idEvent,
        m.M14_ID as idManif,
        ISNULL(m.M14_LIBELLE, e.M02_LIBELLE) as libelle,
        e.M02_DATE_DEBUT as dateDebut,
        e.M02_DATE_FIN as dateFin,
        DATEDIFF(MINUTE, e.M02_DATE_DEBUT, e.M02_DATE_FIN) as dureeMinutes,
        e.M02_PAX as pax,
        s.M21_LIBELLE as statut,
        e.M02_ETAT_M21 as idStatut,
        l.M07_LIBELLE as salle,
        lm.M10_ID_LIEUX_M07 as idSalle,
        ISNULL(o.G09_NOM_SOCIAL, 'Non renseigné') as organisme,
        m.M14_ID_ORGANISME_G09 as idOrganisme,
        ISNULL(t.M27_LIBELLE, 'Non classifié') as typeManif
      FROM dbo.MAN_EVENEMENTS_M02 e
      JOIN dbo.MAN_LIEUX_MANIF_M10 lm ON lm.M10_ID_EVENT_M02 = e.M02_ID
      JOIN dbo.MAN_LIEUX_M07 l ON l.M07_ID = lm.M10_ID_LIEUX_M07
      LEFT JOIN dbo.MAN_MANIFESTATIONS_M14 m ON m.M14_ID = e.M02_ID_MANIF_M14
      LEFT JOIN dbo.GRC_ORGANISMES_G09 o ON o.G09_ID = m.M14_ID_ORGANISME_G09
      LEFT JOIN dbo.MAN_ETAT_M21 s ON s.M21_ID = e.M02_ETAT_M21
      LEFT JOIN dbo.MAN_TYPE_MAN1_M27 t ON t.M27_ID = m.M14_TYPE_MAN1_M27
      WHERE ${whereClause}
      ORDER BY e.M02_DATE_DEBUT DESC
      OFFSET ${offset} ROWS FETCH NEXT ${limit} ROWS ONLY
    `),
    db.get(`
      SELECT COUNT(DISTINCT e.M02_ID) as total
      FROM dbo.MAN_EVENEMENTS_M02 e
      JOIN dbo.MAN_LIEUX_MANIF_M10 lm ON lm.M10_ID_EVENT_M02 = e.M02_ID
      JOIN dbo.MAN_LIEUX_M07 l ON l.M07_ID = lm.M10_ID_LIEUX_M07
      LEFT JOIN dbo.MAN_MANIFESTATIONS_M14 m ON m.M14_ID = e.M02_ID_MANIF_M14
      WHERE ${whereClause}
    `),
  ]);

  return { rows, total: countRow?.total || 0 };
}

async function findEtats() {
  return db.all('SELECT M21_ID as id, M21_LIBELLE as libelle, M21_ORDRE as ordre FROM dbo.MAN_ETAT_M21 ORDER BY M21_ORDRE');
}

async function findTypes() {
  return db.all('SELECT M27_ID as id, M27_LIBELLE as libelle FROM dbo.MAN_TYPE_MAN1_M27 WHERE M27_INACTIF = 0 ORDER BY M27_LIBELLE');
}

module.exports = { findAll, findEtats, findTypes };
