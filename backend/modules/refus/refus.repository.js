const { db } = require('../../config/db');

// État 2 = « Refusé » (référentiel MAN_ETAT_M21)
const ETAT_REFUSE = 2;

async function getStats(dateDebut, dateFin) {
  const [totaux, topOrganismes, topSalles, parType, mensuel] = await Promise.all([
    // Totaux des refus
    db.get(`
      SELECT
        COUNT(DISTINCT e.M02_ID) as nbEvenements,
        COUNT(DISTINCT m.M14_ID) as nbManifestations,
        COUNT(DISTINCT m.M14_ID_ORGANISME_G09) as nbOrganismes,
        COUNT(DISTINCT lm.M10_ID_LIEUX_M07) as nbSalles,
        CAST(SUM(DATEDIFF(MINUTE, e.M02_DATE_DEBUT, e.M02_DATE_FIN)) / 60.0 AS DECIMAL(10,1)) as heuresDemandees
      FROM dbo.MAN_EVENEMENTS_M02 e
      LEFT JOIN dbo.MAN_LIEUX_MANIF_M10 lm ON lm.M10_ID_EVENT_M02 = e.M02_ID
      LEFT JOIN dbo.MAN_MANIFESTATIONS_M14 m ON m.M14_ID = e.M02_ID_MANIF_M14
      WHERE e.M02_DATE_DEBUT >= '${dateDebut}'
        AND e.M02_DATE_DEBUT <= '${dateFin}'
        AND e.M02_ETAT_M21 = ${ETAT_REFUSE}
    `),

    // Top 10 organismes les plus refusés
    db.all(`
      SELECT TOP 10
        ISNULL(o.G09_NOM_SOCIAL, 'Non renseigné') as organisme,
        m.M14_ID_ORGANISME_G09 as idOrganisme,
        COUNT(DISTINCT e.M02_ID) as nbEvenements,
        COUNT(DISTINCT m.M14_ID) as nbManifestations
      FROM dbo.MAN_EVENEMENTS_M02 e
      LEFT JOIN dbo.MAN_MANIFESTATIONS_M14 m ON m.M14_ID = e.M02_ID_MANIF_M14
      LEFT JOIN dbo.GRC_ORGANISMES_G09 o ON o.G09_ID = m.M14_ID_ORGANISME_G09
      WHERE e.M02_DATE_DEBUT >= '${dateDebut}'
        AND e.M02_DATE_DEBUT <= '${dateFin}'
        AND e.M02_ETAT_M21 = ${ETAT_REFUSE}
      GROUP BY m.M14_ID_ORGANISME_G09, o.G09_NOM_SOCIAL
      ORDER BY nbEvenements DESC
    `),

    // Top 10 salles les plus refusées
    db.all(`
      SELECT TOP 10
        l.M07_LIBELLE as salle,
        lm.M10_ID_LIEUX_M07 as idSalle,
        COUNT(DISTINCT e.M02_ID) as nbEvenements
      FROM dbo.MAN_EVENEMENTS_M02 e
      JOIN dbo.MAN_LIEUX_MANIF_M10 lm ON lm.M10_ID_EVENT_M02 = e.M02_ID
      JOIN dbo.MAN_LIEUX_M07 l ON l.M07_ID = lm.M10_ID_LIEUX_M07
      WHERE e.M02_DATE_DEBUT >= '${dateDebut}'
        AND e.M02_DATE_DEBUT <= '${dateFin}'
        AND e.M02_ETAT_M21 = ${ETAT_REFUSE}
        AND l.M07_LIBELLE != ''
      GROUP BY lm.M10_ID_LIEUX_M07, l.M07_LIBELLE
      ORDER BY nbEvenements DESC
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
        AND e.M02_ETAT_M21 = ${ETAT_REFUSE}
      GROUP BY m.M14_TYPE_MAN1_M27, t.M27_LIBELLE
      ORDER BY nbEvenements DESC
    `),

    // Évolution mensuelle des refus
    db.all(`
      SELECT
        YEAR(e.M02_DATE_DEBUT) as annee,
        MONTH(e.M02_DATE_DEBUT) as mois,
        COUNT(DISTINCT e.M02_ID) as nbEvenements
      FROM dbo.MAN_EVENEMENTS_M02 e
      WHERE e.M02_DATE_DEBUT >= '${dateDebut}'
        AND e.M02_DATE_DEBUT <= '${dateFin}'
        AND e.M02_ETAT_M21 = ${ETAT_REFUSE}
      GROUP BY YEAR(e.M02_DATE_DEBUT), MONTH(e.M02_DATE_DEBUT)
      ORDER BY annee, mois
    `),
  ]);

  return { totaux, topOrganismes, topSalles, parType, mensuel };
}

/** Détail (liste) des refus pour export. */
async function findRefus(dateDebut, dateFin) {
  return db.all(`
    SELECT
      ISNULL(m.M14_LIBELLE, e.M02_LIBELLE) as libelle,
      ISNULL(o.G09_NOM_SOCIAL, 'Non renseigné') as organisme,
      ISNULL(l.M07_LIBELLE, '—') as salle,
      e.M02_DATE_DEBUT as dateDebut,
      e.M02_DATE_FIN as dateFin,
      DATEDIFF(MINUTE, e.M02_DATE_DEBUT, e.M02_DATE_FIN) as dureeMinutes,
      ISNULL(t.M27_LIBELLE, 'Non classifié') as typeManif
    FROM dbo.MAN_EVENEMENTS_M02 e
    LEFT JOIN dbo.MAN_LIEUX_MANIF_M10 lm ON lm.M10_ID_EVENT_M02 = e.M02_ID
    LEFT JOIN dbo.MAN_LIEUX_M07 l ON l.M07_ID = lm.M10_ID_LIEUX_M07
    LEFT JOIN dbo.MAN_MANIFESTATIONS_M14 m ON m.M14_ID = e.M02_ID_MANIF_M14
    LEFT JOIN dbo.GRC_ORGANISMES_G09 o ON o.G09_ID = m.M14_ID_ORGANISME_G09
    LEFT JOIN dbo.MAN_TYPE_MAN1_M27 t ON t.M27_ID = m.M14_TYPE_MAN1_M27
    WHERE e.M02_DATE_DEBUT >= '${dateDebut}'
      AND e.M02_DATE_DEBUT <= '${dateFin}'
      AND e.M02_ETAT_M21 = ${ETAT_REFUSE}
    ORDER BY e.M02_DATE_DEBUT DESC
  `);
}

module.exports = { getStats, findRefus };
