const { db } = require('../../config/db');

async function findAll() {
  return db.all(`
    SELECT M07_ID as id, M07_LIBELLE as libelle, M07_ID_PERE_M07 as idPere,
           M07_NB_PLACES as nbPlaces, M07_NIVEAU as niveau, M07_ORDRE as ordre,
           M07_DESC as description, M07_ADRESSE as adresse, M07_COULEUR as couleur
    FROM dbo.MAN_LIEUX_M07
    ORDER BY M07_ORDRE, M07_ID
  `);
}

async function findStats(idSalle, dateDebut, dateFin) {
  const rows = await db.all(`
    SELECT
      COUNT(DISTINCT e.M02_ID) as nbEvenements,
      COUNT(DISTINCT m.M14_ID) as nbManifestations,
      COUNT(DISTINCT m.M14_ID_ORGANISME_G09) as nbOrganismes,
      CAST(SUM(DATEDIFF(MINUTE, e.M02_DATE_DEBUT, e.M02_DATE_FIN)) / 60.0 AS DECIMAL(10,1)) as heuresOccupees,
      CAST(AVG(DATEDIFF(MINUTE, e.M02_DATE_DEBUT, e.M02_DATE_FIN)) / 60.0 AS DECIMAL(10,1)) as dureeMoyenneH
    FROM dbo.MAN_EVENEMENTS_M02 e
    JOIN dbo.MAN_LIEUX_MANIF_M10 lm ON lm.M10_ID_EVENT_M02 = e.M02_ID
    LEFT JOIN dbo.MAN_MANIFESTATIONS_M14 m ON m.M14_ID = e.M02_ID_MANIF_M14
    WHERE lm.M10_ID_LIEUX_M07 = ${idSalle}
      AND e.M02_DATE_DEBUT >= '${dateDebut}'
      AND e.M02_DATE_DEBUT <= '${dateFin}'
      AND e.M02_ETAT_M21 NOT IN (1, 2)
      AND e.M02_DATE_FIN > e.M02_DATE_DEBUT
  `);
  return rows[0];
}

async function findOccupationMensuelle(idSalle, dateDebut, dateFin) {
  return db.all(`
    SELECT
      YEAR(e.M02_DATE_DEBUT) as annee,
      MONTH(e.M02_DATE_DEBUT) as mois,
      COUNT(DISTINCT e.M02_ID) as nbEvenements,
      CAST(SUM(DATEDIFF(MINUTE, e.M02_DATE_DEBUT, e.M02_DATE_FIN)) / 60.0 AS DECIMAL(10,1)) as heuresOccupees
    FROM dbo.MAN_EVENEMENTS_M02 e
    JOIN dbo.MAN_LIEUX_MANIF_M10 lm ON lm.M10_ID_EVENT_M02 = e.M02_ID
    WHERE lm.M10_ID_LIEUX_M07 = ${idSalle}
      AND e.M02_DATE_DEBUT >= '${dateDebut}'
      AND e.M02_DATE_DEBUT <= '${dateFin}'
      AND e.M02_ETAT_M21 NOT IN (1, 2)
      AND e.M02_DATE_FIN > e.M02_DATE_DEBUT
    GROUP BY YEAR(e.M02_DATE_DEBUT), MONTH(e.M02_DATE_DEBUT)
    ORDER BY annee, mois
  `);
}

async function findTopOrganismes(idSalle, dateDebut, dateFin, limit = 10) {
  return db.all(`
    SELECT TOP ${limit}
      o.G09_NOM_SOCIAL as organisme,
      m.M14_ID_ORGANISME_G09 as idOrganisme,
      COUNT(DISTINCT m.M14_ID) as nbManifestations,
      COUNT(DISTINCT e.M02_ID) as nbEvenements,
      CAST(SUM(DATEDIFF(MINUTE, e.M02_DATE_DEBUT, e.M02_DATE_FIN)) / 60.0 AS DECIMAL(10,1)) as heures
    FROM dbo.MAN_EVENEMENTS_M02 e
    JOIN dbo.MAN_LIEUX_MANIF_M10 lm ON lm.M10_ID_EVENT_M02 = e.M02_ID
    LEFT JOIN dbo.MAN_MANIFESTATIONS_M14 m ON m.M14_ID = e.M02_ID_MANIF_M14
    LEFT JOIN dbo.GRC_ORGANISMES_G09 o ON o.G09_ID = m.M14_ID_ORGANISME_G09
    WHERE lm.M10_ID_LIEUX_M07 = ${idSalle}
      AND e.M02_DATE_DEBUT >= '${dateDebut}'
      AND e.M02_DATE_DEBUT <= '${dateFin}'
      AND e.M02_ETAT_M21 NOT IN (1, 2)
    GROUP BY m.M14_ID_ORGANISME_G09, o.G09_NOM_SOCIAL
    ORDER BY nbEvenements DESC
  `);
}

async function findRepartitionCreneaux(idSalle, dateDebut, dateFin) {
  return db.all(`
    SELECT
      CASE
        WHEN DATEPART(HOUR, e.M02_DATE_DEBUT) < 12 THEN 'Matin (< 12h)'
        WHEN DATEPART(HOUR, e.M02_DATE_DEBUT) < 17 THEN 'Après-midi (12h-17h)'
        ELSE 'Soirée (>= 17h)'
      END as creneau,
      COUNT(DISTINCT e.M02_ID) as nbEvenements
    FROM dbo.MAN_EVENEMENTS_M02 e
    JOIN dbo.MAN_LIEUX_MANIF_M10 lm ON lm.M10_ID_EVENT_M02 = e.M02_ID
    WHERE lm.M10_ID_LIEUX_M07 = ${idSalle}
      AND e.M02_DATE_DEBUT >= '${dateDebut}'
      AND e.M02_DATE_DEBUT <= '${dateFin}'
      AND e.M02_ETAT_M21 NOT IN (1, 2)
    GROUP BY
      CASE
        WHEN DATEPART(HOUR, e.M02_DATE_DEBUT) < 12 THEN 'Matin (< 12h)'
        WHEN DATEPART(HOUR, e.M02_DATE_DEBUT) < 17 THEN 'Après-midi (12h-17h)'
        ELSE 'Soirée (>= 17h)'
      END
    ORDER BY nbEvenements DESC
  `);
}

async function findRepartitionJours(idSalle, dateDebut, dateFin) {
  return db.all(`
    SELECT
      DATENAME(WEEKDAY, e.M02_DATE_DEBUT) as jour,
      DATEPART(WEEKDAY, e.M02_DATE_DEBUT) as numJour,
      COUNT(DISTINCT e.M02_ID) as nbEvenements
    FROM dbo.MAN_EVENEMENTS_M02 e
    JOIN dbo.MAN_LIEUX_MANIF_M10 lm ON lm.M10_ID_EVENT_M02 = e.M02_ID
    WHERE lm.M10_ID_LIEUX_M07 = ${idSalle}
      AND e.M02_DATE_DEBUT >= '${dateDebut}'
      AND e.M02_DATE_DEBUT <= '${dateFin}'
      AND e.M02_ETAT_M21 NOT IN (1, 2)
    GROUP BY DATENAME(WEEKDAY, e.M02_DATE_DEBUT), DATEPART(WEEKDAY, e.M02_DATE_DEBUT)
    ORDER BY numJour
  `);
}

module.exports = {
  findAll, findStats, findOccupationMensuelle, findTopOrganismes,
  findRepartitionCreneaux, findRepartitionJours,
};
