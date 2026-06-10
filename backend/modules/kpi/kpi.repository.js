const { db } = require('../../config/db');

async function getDashboard(dateDebut, dateFin) {
  const anneeDebut = dateDebut.substring(0, 4);
  const anneeFin   = dateFin.substring(0, 4);

  const [totaux, topSalles, topOrg, parType, parStatut, tendanceMensuelle, parJour] = await Promise.all([
    // Totaux généraux
    db.get(`
      SELECT
        COUNT(DISTINCT e.M02_ID) as nbEvenements,
        COUNT(DISTINCT m.M14_ID) as nbManifestations,
        COUNT(DISTINCT lm.M10_ID_LIEUX_M07) as nbSalles,
        COUNT(DISTINCT m.M14_ID_ORGANISME_G09) as nbOrganismes,
        CAST(SUM(DATEDIFF(MINUTE, e.M02_DATE_DEBUT, e.M02_DATE_FIN)) / 60.0 AS DECIMAL(10,1)) as heuresTotal,
        CAST(AVG(DATEDIFF(MINUTE, e.M02_DATE_DEBUT, e.M02_DATE_FIN)) / 60.0 AS DECIMAL(10,2)) as dureeMoyenneH
      FROM dbo.MAN_EVENEMENTS_M02 e
      JOIN dbo.MAN_LIEUX_MANIF_M10 lm ON lm.M10_ID_EVENT_M02 = e.M02_ID
      LEFT JOIN dbo.MAN_MANIFESTATIONS_M14 m ON m.M14_ID = e.M02_ID_MANIF_M14
      WHERE e.M02_DATE_DEBUT >= '${dateDebut}'
        AND e.M02_DATE_DEBUT <= '${dateFin}'
        AND e.M02_ETAT_M21 NOT IN (1, 2)
        AND e.M02_DATE_FIN > e.M02_DATE_DEBUT
    `),

    // Top salles
    db.all(`
      SELECT TOP 10
        l.M07_LIBELLE as salle,
        lm.M10_ID_LIEUX_M07 as idSalle,
        COUNT(DISTINCT e.M02_ID) as nbEvenements,
        CAST(SUM(DATEDIFF(MINUTE, e.M02_DATE_DEBUT, e.M02_DATE_FIN)) / 60.0 AS DECIMAL(10,1)) as heures
      FROM dbo.MAN_EVENEMENTS_M02 e
      JOIN dbo.MAN_LIEUX_MANIF_M10 lm ON lm.M10_ID_EVENT_M02 = e.M02_ID
      JOIN dbo.MAN_LIEUX_M07 l ON l.M07_ID = lm.M10_ID_LIEUX_M07
      WHERE e.M02_DATE_DEBUT >= '${dateDebut}'
        AND e.M02_DATE_DEBUT <= '${dateFin}'
        AND e.M02_ETAT_M21 NOT IN (1, 2)
        AND l.M07_LIBELLE != ''
        AND e.M02_DATE_FIN > e.M02_DATE_DEBUT
      GROUP BY lm.M10_ID_LIEUX_M07, l.M07_LIBELLE
      ORDER BY nbEvenements DESC
    `),

    // Top organismes
    db.all(`
      SELECT TOP 10
        ISNULL(o.G09_NOM_SOCIAL, 'Non renseigné') as organisme,
        m.M14_ID_ORGANISME_G09 as idOrganisme,
        COUNT(DISTINCT m.M14_ID) as nbManifestations,
        COUNT(DISTINCT e.M02_ID) as nbEvenements,
        CAST(SUM(DATEDIFF(MINUTE, e.M02_DATE_DEBUT, e.M02_DATE_FIN)) / 60.0 AS DECIMAL(10,1)) as heures
      FROM dbo.MAN_EVENEMENTS_M02 e
      LEFT JOIN dbo.MAN_MANIFESTATIONS_M14 m ON m.M14_ID = e.M02_ID_MANIF_M14
      LEFT JOIN dbo.GRC_ORGANISMES_G09 o ON o.G09_ID = m.M14_ID_ORGANISME_G09
      WHERE e.M02_DATE_DEBUT >= '${dateDebut}'
        AND e.M02_DATE_DEBUT <= '${dateFin}'
        AND e.M02_ETAT_M21 NOT IN (1, 2)
        AND e.M02_DATE_FIN > e.M02_DATE_DEBUT
      GROUP BY m.M14_ID_ORGANISME_G09, o.G09_NOM_SOCIAL
      ORDER BY nbManifestations DESC
    `),

    // Répartition par type de manifestation
    db.all(`
      SELECT
        ISNULL(t.M27_LIBELLE, 'Non classifié') as type,
        COUNT(DISTINCT m.M14_ID) as nbManifestations,
        COUNT(DISTINCT e.M02_ID) as nbEvenements
      FROM dbo.MAN_EVENEMENTS_M02 e
      LEFT JOIN dbo.MAN_MANIFESTATIONS_M14 m ON m.M14_ID = e.M02_ID_MANIF_M14
      LEFT JOIN dbo.MAN_TYPE_MAN1_M27 t ON t.M27_ID = m.M14_TYPE_MAN1_M27
      WHERE e.M02_DATE_DEBUT >= '${dateDebut}'
        AND e.M02_DATE_DEBUT <= '${dateFin}'
        AND e.M02_ETAT_M21 NOT IN (1, 2)
      GROUP BY m.M14_TYPE_MAN1_M27, t.M27_LIBELLE
      ORDER BY nbManifestations DESC
    `),

    // Répartition par statut
    db.all(`
      SELECT
        ISNULL(s.M21_LIBELLE, 'Inconnu') as statut,
        e.M02_ETAT_M21 as idStatut,
        COUNT(DISTINCT e.M02_ID) as nbEvenements
      FROM dbo.MAN_EVENEMENTS_M02 e
      LEFT JOIN dbo.MAN_ETAT_M21 s ON s.M21_ID = e.M02_ETAT_M21
      WHERE e.M02_DATE_DEBUT >= '${dateDebut}'
        AND e.M02_DATE_DEBUT <= '${dateFin}'
      GROUP BY e.M02_ETAT_M21, s.M21_LIBELLE
      ORDER BY nbEvenements DESC
    `),

    // Tendance mensuelle
    db.all(`
      SELECT
        YEAR(e.M02_DATE_DEBUT) as annee,
        MONTH(e.M02_DATE_DEBUT) as mois,
        COUNT(DISTINCT e.M02_ID) as nbEvenements,
        COUNT(DISTINCT m.M14_ID) as nbManifestations,
        CAST(SUM(DATEDIFF(MINUTE, e.M02_DATE_DEBUT, e.M02_DATE_FIN)) / 60.0 AS DECIMAL(10,1)) as heures
      FROM dbo.MAN_EVENEMENTS_M02 e
      LEFT JOIN dbo.MAN_MANIFESTATIONS_M14 m ON m.M14_ID = e.M02_ID_MANIF_M14
      WHERE e.M02_DATE_DEBUT >= '${dateDebut}'
        AND e.M02_DATE_DEBUT <= '${dateFin}'
        AND e.M02_ETAT_M21 NOT IN (1, 2)
        AND e.M02_DATE_FIN > e.M02_DATE_DEBUT
      GROUP BY YEAR(e.M02_DATE_DEBUT), MONTH(e.M02_DATE_DEBUT)
      ORDER BY annee, mois
    `),

    // Répartition par jour de la semaine
    db.all(`
      SELECT
        DATEPART(WEEKDAY, e.M02_DATE_DEBUT) as numJour,
        DATENAME(WEEKDAY, e.M02_DATE_DEBUT) as jour,
        COUNT(DISTINCT e.M02_ID) as nbEvenements
      FROM dbo.MAN_EVENEMENTS_M02 e
      WHERE e.M02_DATE_DEBUT >= '${dateDebut}'
        AND e.M02_DATE_DEBUT <= '${dateFin}'
        AND e.M02_ETAT_M21 NOT IN (1, 2)
      GROUP BY DATEPART(WEEKDAY, e.M02_DATE_DEBUT), DATENAME(WEEKDAY, e.M02_DATE_DEBUT)
      ORDER BY numJour
    `),
  ]);

  return { totaux, topSalles, topOrganismes: topOrg, parType, parStatut, tendanceMensuelle, parJour };
}

async function getOccupationSalles(dateDebut, dateFin) {
  return db.all(`
    SELECT
      l.M07_ID as idSalle,
      l.M07_LIBELLE as salle,
      l.M07_NB_PLACES as capacite,
      l.M07_ID_PERE_M07 as idPere,
      p.M07_LIBELLE as batiment,
      COUNT(DISTINCT e.M02_ID) as nbEvenements,
      COUNT(DISTINCT m.M14_ID) as nbManifestations,
      COUNT(DISTINCT m.M14_ID_ORGANISME_G09) as nbOrganismes,
      CAST(SUM(DATEDIFF(MINUTE, e.M02_DATE_DEBUT, e.M02_DATE_FIN)) / 60.0 AS DECIMAL(10,1)) as heuresOccupees,
      CAST(AVG(DATEDIFF(MINUTE, e.M02_DATE_DEBUT, e.M02_DATE_FIN)) / 60.0 AS DECIMAL(10,2)) as dureeMoyenneH
    FROM dbo.MAN_LIEUX_M07 l
    LEFT JOIN dbo.MAN_LIEUX_M07 p ON p.M07_ID = l.M07_ID_PERE_M07
    LEFT JOIN dbo.MAN_LIEUX_MANIF_M10 lm ON lm.M10_ID_LIEUX_M07 = l.M07_ID
    LEFT JOIN dbo.MAN_EVENEMENTS_M02 e ON e.M02_ID = lm.M10_ID_EVENT_M02
      AND e.M02_DATE_DEBUT >= '${dateDebut}'
      AND e.M02_DATE_DEBUT <= '${dateFin}'
      AND e.M02_ETAT_M21 NOT IN (1, 2)
      AND e.M02_DATE_FIN > e.M02_DATE_DEBUT
    LEFT JOIN dbo.MAN_MANIFESTATIONS_M14 m ON m.M14_ID = e.M02_ID_MANIF_M14
    WHERE l.M07_LIBELLE != ''
    GROUP BY l.M07_ID, l.M07_LIBELLE, l.M07_NB_PLACES, l.M07_ID_PERE_M07, p.M07_LIBELLE
    ORDER BY nbEvenements DESC
  `);
}

module.exports = { getDashboard, getOccupationSalles };
