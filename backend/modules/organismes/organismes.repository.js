const { db } = require('../../config/db');

async function findAll(dateDebut, dateFin, search = '', limit = 50, offset = 0) {
  const searchClause = search
    ? `AND o.G09_NOM_SOCIAL LIKE '%${search.replace(/'/g, "''")}%'`
    : '';

  const [rows, countRow] = await Promise.all([
    db.all(`
      SELECT
        o.G09_ID as id,
        o.G09_NOM_SOCIAL as nom,
        o.G09_EMAIL as email,
        o.G09_TEL as tel,
        o.G09_VILLE as ville,
        COUNT(DISTINCT m.M14_ID) as nbManifestations,
        COUNT(DISTINCT e.M02_ID) as nbEvenements,
        CAST(SUM(DATEDIFF(MINUTE, e.M02_DATE_DEBUT, e.M02_DATE_FIN)) / 60.0 AS DECIMAL(10,1)) as heures,
        MAX(m.M14_DATE_FIN) as derniereReservation
      FROM dbo.GRC_ORGANISMES_G09 o
      JOIN dbo.MAN_MANIFESTATIONS_M14 m ON m.M14_ID_ORGANISME_G09 = o.G09_ID
      JOIN dbo.MAN_EVENEMENTS_M02 e ON e.M02_ID_MANIF_M14 = m.M14_ID
        AND e.M02_DATE_DEBUT >= '${dateDebut}'
        AND e.M02_DATE_DEBUT <= '${dateFin}'
        AND e.M02_ETAT_M21 NOT IN (1, 2)
        AND e.M02_DATE_FIN > e.M02_DATE_DEBUT
      WHERE 1=1 ${searchClause}
      GROUP BY o.G09_ID, o.G09_NOM_SOCIAL, o.G09_EMAIL, o.G09_TEL, o.G09_VILLE
      ORDER BY nbManifestations DESC
      OFFSET ${offset} ROWS FETCH NEXT ${limit} ROWS ONLY
    `),
    db.get(`
      SELECT COUNT(DISTINCT o.G09_ID) as total
      FROM dbo.GRC_ORGANISMES_G09 o
      JOIN dbo.MAN_MANIFESTATIONS_M14 m ON m.M14_ID_ORGANISME_G09 = o.G09_ID
      JOIN dbo.MAN_EVENEMENTS_M02 e ON e.M02_ID_MANIF_M14 = m.M14_ID
        AND e.M02_DATE_DEBUT >= '${dateDebut}'
        AND e.M02_DATE_DEBUT <= '${dateFin}'
        AND e.M02_ETAT_M21 NOT IN (1, 2)
      WHERE 1=1 ${searchClause}
    `),
  ]);

  return { rows, total: countRow?.total || 0 };
}

async function findStats(id, dateDebut, dateFin) {
  const [stats, parSalle, parType, mensuel] = await Promise.all([
    db.get(`
      SELECT
        o.G09_NOM_SOCIAL as nom, o.G09_EMAIL as email, o.G09_TEL as tel,
        o.G09_VILLE as ville, o.G09_ADRESSE as adresse,
        COUNT(DISTINCT m.M14_ID) as nbManifestations,
        COUNT(DISTINCT e.M02_ID) as nbEvenements,
        COUNT(DISTINCT lm.M10_ID_LIEUX_M07) as nbSalles,
        CAST(SUM(DATEDIFF(MINUTE, e.M02_DATE_DEBUT, e.M02_DATE_FIN)) / 60.0 AS DECIMAL(10,1)) as heures,
        CAST(AVG(DATEDIFF(MINUTE, e.M02_DATE_DEBUT, e.M02_DATE_FIN)) / 60.0 AS DECIMAL(10,2)) as dureeMoyenneH
      FROM dbo.GRC_ORGANISMES_G09 o
      LEFT JOIN dbo.MAN_MANIFESTATIONS_M14 m ON m.M14_ID_ORGANISME_G09 = o.G09_ID
      LEFT JOIN dbo.MAN_EVENEMENTS_M02 e ON e.M02_ID_MANIF_M14 = m.M14_ID
        AND e.M02_DATE_DEBUT >= '${dateDebut}'
        AND e.M02_DATE_DEBUT <= '${dateFin}'
        AND e.M02_ETAT_M21 NOT IN (1, 2)
        AND e.M02_DATE_FIN > e.M02_DATE_DEBUT
      LEFT JOIN dbo.MAN_LIEUX_MANIF_M10 lm ON lm.M10_ID_EVENT_M02 = e.M02_ID
      WHERE o.G09_ID = ${id}
      GROUP BY o.G09_ID, o.G09_NOM_SOCIAL, o.G09_EMAIL, o.G09_TEL, o.G09_VILLE, o.G09_ADRESSE
    `),
    db.all(`
      SELECT TOP 10
        l.M07_LIBELLE as salle,
        lm.M10_ID_LIEUX_M07 as idSalle,
        COUNT(DISTINCT e.M02_ID) as nbEvenements,
        CAST(SUM(DATEDIFF(MINUTE, e.M02_DATE_DEBUT, e.M02_DATE_FIN)) / 60.0 AS DECIMAL(10,1)) as heures
      FROM dbo.MAN_MANIFESTATIONS_M14 m
      JOIN dbo.MAN_EVENEMENTS_M02 e ON e.M02_ID_MANIF_M14 = m.M14_ID
      JOIN dbo.MAN_LIEUX_MANIF_M10 lm ON lm.M10_ID_EVENT_M02 = e.M02_ID
      JOIN dbo.MAN_LIEUX_M07 l ON l.M07_ID = lm.M10_ID_LIEUX_M07
      WHERE m.M14_ID_ORGANISME_G09 = ${id}
        AND e.M02_DATE_DEBUT >= '${dateDebut}'
        AND e.M02_DATE_DEBUT <= '${dateFin}'
        AND e.M02_ETAT_M21 NOT IN (1, 2)
        AND e.M02_DATE_FIN > e.M02_DATE_DEBUT
      GROUP BY lm.M10_ID_LIEUX_M07, l.M07_LIBELLE
      ORDER BY nbEvenements DESC
    `),
    db.all(`
      SELECT
        ISNULL(t.M27_LIBELLE, 'Non classifié') as type,
        COUNT(DISTINCT m.M14_ID) as nbManifestations
      FROM dbo.MAN_MANIFESTATIONS_M14 m
      LEFT JOIN dbo.MAN_TYPE_MAN1_M27 t ON t.M27_ID = m.M14_TYPE_MAN1_M27
      WHERE m.M14_ID_ORGANISME_G09 = ${id}
        AND m.M14_DATE_DEBUT >= '${dateDebut}'
        AND m.M14_DATE_DEBUT <= '${dateFin}'
      GROUP BY m.M14_TYPE_MAN1_M27, t.M27_LIBELLE
      ORDER BY nbManifestations DESC
    `),
    db.all(`
      SELECT
        YEAR(e.M02_DATE_DEBUT) as annee,
        MONTH(e.M02_DATE_DEBUT) as mois,
        COUNT(DISTINCT e.M02_ID) as nbEvenements,
        CAST(SUM(DATEDIFF(MINUTE, e.M02_DATE_DEBUT, e.M02_DATE_FIN)) / 60.0 AS DECIMAL(10,1)) as heures
      FROM dbo.MAN_MANIFESTATIONS_M14 m
      JOIN dbo.MAN_EVENEMENTS_M02 e ON e.M02_ID_MANIF_M14 = m.M14_ID
      WHERE m.M14_ID_ORGANISME_G09 = ${id}
        AND e.M02_DATE_DEBUT >= '${dateDebut}'
        AND e.M02_DATE_DEBUT <= '${dateFin}'
        AND e.M02_ETAT_M21 NOT IN (1, 2)
        AND e.M02_DATE_FIN > e.M02_DATE_DEBUT
      GROUP BY YEAR(e.M02_DATE_DEBUT), MONTH(e.M02_DATE_DEBUT)
      ORDER BY annee, mois
    `),
  ]);
  return { stats, parSalle, parType, mensuel };
}

/**
 * Toutes les réservations (événements) d'un organisme sur la période,
 * quel que soit l'état (y compris annulées et refusées).
 */
async function findReservations(id, dateDebut, dateFin) {
  return db.all(`
    SELECT
      e.M02_ID as idEvent,
      m.M14_ID as idManif,
      ISNULL(m.M14_LIBELLE, e.M02_LIBELLE) as libelle,
      e.M02_DATE_DEBUT as dateDebut,
      e.M02_DATE_FIN as dateFin,
      DATEDIFF(MINUTE, e.M02_DATE_DEBUT, e.M02_DATE_FIN) as dureeMinutes,
      e.M02_PAX as pax,
      ISNULL(s.M21_LIBELLE, 'Inconnu') as statut,
      e.M02_ETAT_M21 as idStatut,
      ISNULL(l.M07_LIBELLE, '—') as salle,
      lm.M10_ID_LIEUX_M07 as idSalle,
      ISNULL(t.M27_LIBELLE, 'Non classifié') as typeManif
    FROM dbo.MAN_EVENEMENTS_M02 e
    LEFT JOIN dbo.MAN_LIEUX_MANIF_M10 lm ON lm.M10_ID_EVENT_M02 = e.M02_ID
    LEFT JOIN dbo.MAN_LIEUX_M07 l ON l.M07_ID = lm.M10_ID_LIEUX_M07
    JOIN dbo.MAN_MANIFESTATIONS_M14 m ON m.M14_ID = e.M02_ID_MANIF_M14
    LEFT JOIN dbo.MAN_ETAT_M21 s ON s.M21_ID = e.M02_ETAT_M21
    LEFT JOIN dbo.MAN_TYPE_MAN1_M27 t ON t.M27_ID = m.M14_TYPE_MAN1_M27
    WHERE m.M14_ID_ORGANISME_G09 = ${parseInt(id)}
      AND e.M02_DATE_DEBUT >= '${dateDebut}'
      AND e.M02_DATE_DEBUT <= '${dateFin}'
    ORDER BY e.M02_DATE_DEBUT DESC
  `);
}

/** Liste complète (sans pagination) des organismes pour export. */
async function findAllForExport(dateDebut, dateFin, search = '') {
  const { rows } = await findAll(dateDebut, dateFin, search, 100000, 0);
  return rows;
}

module.exports = { findAll, findStats, findReservations, findAllForExport };
