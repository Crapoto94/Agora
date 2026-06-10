# AGORA Stats — Application de statistiques d'occupation des salles

## Présentation

Application fullstack de visualisation des statistiques d'occupation des salles de la Ville d'Ivry-sur-Seine,
construite à partir de la base SQL Server **AGORA** (`IVRAGORA_PROD`).

Stack technique conforme au `GUIDE_NOUVELLE_APP_VILLE.md` :
- **Backend** : Node.js + Express 5 + mssql
- **Frontend** : React 18 + TypeScript + Vite + Tailwind CSS + Recharts
- **Conteneurisation** : Docker Compose (ports 3850/3851)

---

## Démarrage rapide (développement)

### Prérequis
- Node.js 20+
- Accès réseau à `agora.ivry.local\SQLAGORA`

### Backend
```bash
cd backend
cp .env.example .env          # puis renseigner le mot de passe
npm install
npm run dev                    # http://localhost:3850
```

### Frontend
```bash
cd frontend
npm install
npm run dev                    # http://localhost:5173 (proxy → backend :3850)
```

### Docker Compose (production)
```bash
cp .env.example .env           # renseigner APP_API_URL et MSSQL_PASSWORD
docker-compose up -d --build
# Backend : http://HOST:3850
# Frontend : http://HOST:3851
```

---

## Configuration de la base de données

### Fichier `.env` (backend)
```dotenv
MSSQL_SERVER=agora.ivry.local\SQLAGORA
MSSQL_PORT=1433
MSSQL_DATABASE=IVRAGORA_PROD
MSSQL_USER=sa
MSSQL_PASSWORD=<mot_de_passe>
PORT=3850
```

### Via l'interface (menu « Paramétrage DB »)
Les paramètres de connexion peuvent être modifiés sans redémarrage depuis l'interface web.
Ils sont stockés dans `backend/db-config.json` (non committé dans git) et prennent priorité
sur le `.env`. Un test de connexion est proposé avant sauvegarde.

---

## Modèle de données AGORA

La base `IVRAGORA_PROD` contient ~600 tables. Les tables utilisées par l'application :

| Table | Rôle | Lignes (ordre de grandeur) |
|-------|------|---------------------------|
| `MAN_LIEUX_M07` | Salles et bâtiments | ~50 |
| `MAN_EVENEMENTS_M02` | Sessions individuelles d'événements | ~69 000 |
| `MAN_LIEUX_MANIF_M10` | Liaison événement ↔ salle | ~77 000 |
| `MAN_MANIFESTATIONS_M14` | Réservations/manifestations (parent) | ~32 000 |
| `GRC_ORGANISMES_G09` | Organisations/associations | ~7 300 |
| `MAN_ETAT_M21` | États (Annulé, Confirmé, Réalisé…) | 6 |
| `MAN_TYPE_MAN1_M27` | Types de manifestation | ~35 |

### Hiérarchie des salles
```
Bâtiment (M07_ID_PERE_M07 = NULL)
  └── Salle (M07_ID_PERE_M07 = ID du bâtiment)
```

**Bâtiments principaux :**
- Espace Robespierre (Salle 1 à 5)
- Mairie (Salle 1, 2, Conseil Municipal, Salon de réception)
- Maison de la citoyenneté Ivry Port (grande salle, petites salles 1/2/4)
- Salles des Longs Sillons (grande salle)
- JB Clément, Michelet, Quincey, Raspail, Voltaire, Gérard Philipe, Louis Bertrand
- Archives (Salle Saint Just, etc.)

### Relation clé
```
MAN_EVENEMENTS_M02
  ├── M02_DATE_DEBUT / M02_DATE_FIN → horaires (datetime avec heure incluse)
  ├── M02_ETAT_M21 → statut
  └── M02_ID_MANIF_M14 → MAN_MANIFESTATIONS_M14
        └── M14_ID_ORGANISME_G09 → GRC_ORGANISMES_G09 (association)

MAN_LIEUX_MANIF_M10
  ├── M10_ID_EVENT_M02 → événement
  └── M10_ID_LIEUX_M07 → salle
```

### États (MAN_ETAT_M21)
| ID | Libellé |
|----|---------|
| 1 | Annulé |
| 2 | Refusé |
| 3 | A/R |
| 4 | Confirmé |
| 5 | Réalisé |
| 6 | En attente |

> Les statuts 1 (Annulé) et 2 (Refusé) sont **exclus** de tous les calculs d'occupation.

---

## Fonctionnalités

### Tableau de bord (/)
- 6 KPI globaux : événements, manifestations, heures occupées, durée moyenne, salles, organismes
- Évolution mensuelle (événements + heures)
- Top 10 salles et Top 10 organismes
- Répartition par type d'événement et par jour de la semaine
- Répartition par statut

### Vue Salles (/salles)
- Liste de toutes les salles organisées par bâtiment
- Barre de progression d'occupation relative
- Statistiques : événements, heures occupées, nombre d'organismes
- Clic → détail de la salle

### Détail d'une salle (/salles/:id)
- KPI : événements, manifestations, heures, durée moyenne
- Évolution mensuelle (courbe)
- Top organismes utilisateurs de cette salle
- Répartition par créneau (Matin / Après-midi / Soirée)
- Répartition par jour de la semaine

### Vue Organismes (/organismes)
- Liste paginée (50/page) avec recherche textuelle
- Tri par nombre de manifestations décroissant
- Clic → détail de l'organisme

### Détail d'un organisme (/organismes/:id)
- KPI : manifestations, événements, heures, salles
- Évolution mensuelle
- Salles utilisées (top 10)
- Répartition par type de manifestation

### Réservations (/reservations)
- Liste paginée (100/page) avec filtres :
  - Période (date début / date fin)
  - Salle
  - Statut
  - Type de manifestation
- Affichage : libellé, salle, organisme, horaires, durée, statut, type

### Paramétrage DB (/parametres)
- Modification des paramètres SQL Server depuis l'interface
- Test de connexion avant sauvegarde
- Réinitialisation du pool de connexion sans redémarrage

---

## API Backend (port 3850)

| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/status` | Health check |
| GET | `/api/v1/salles` | Liste des salles |
| GET | `/api/v1/salles/:id/stats` | Stats d'une salle |
| GET | `/api/v1/kpi/dashboard` | KPIs globaux |
| GET | `/api/v1/kpi/occupation-salles` | Occupation toutes salles |
| GET | `/api/v1/reservations` | Liste paginée filtrée |
| GET | `/api/v1/reservations/etats` | États (référentiel) |
| GET | `/api/v1/reservations/types` | Types (référentiel) |
| GET | `/api/v1/organismes` | Liste des organismes |
| GET | `/api/v1/organismes/:id/stats` | Stats d'un organisme |
| GET | `/api/v1/config/db` | Config DB (sans mdp) |
| POST | `/api/v1/config/db` | Sauvegarder config DB |
| POST | `/api/v1/config/db/test` | Tester une config DB |

Tous les endpoints acceptent les query params `dateDebut` et `dateFin` (format `YYYY-MM-DD`).
Par défaut : année en cours.

Documentation Swagger interactive : `http://localhost:3850/api-docs`

---

## Structure du projet

```
AGORA/
├── backend/
│   ├── server.js                  # Point d'entrée Express
│   ├── config/db.js               # Pool mssql + config dynamique
│   ├── modules/
│   │   ├── salles/                # Routes, contrôleur, repository salles
│   │   ├── kpi/                   # Routes, contrôleur, repository KPI
│   │   ├── reservations/          # Routes, contrôleur, repository réservations
│   │   ├── organismes/            # Routes, contrôleur, repository organismes
│   │   └── config-db/             # Route paramétrage connexion DB
│   ├── .env.example
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.tsx                # Routing React
│   │   ├── api/                   # Client Axios + fonctions API
│   │   ├── components/            # Layout, KPICard, Spinner, charts…
│   │   └── pages/                 # Dashboard, Salles, Organismes, Réservations, Paramétrage
│   ├── Dockerfile
│   └── nginx.conf
├── docker-compose.yml
├── .env.example                   # Template variables d'environnement
├── .gitignore
├── GUIDE_NOUVELLE_APP_VILLE.md
└── agora.md                       # Ce fichier
```

---

## Sécurité

- Les credentials SQL Server ne sont jamais exposés côté frontend
- Le `.env` et `db-config.json` sont dans le `.gitignore`
- L'endpoint `GET /config/db` ne retourne pas le mot de passe
- Requêtes SQL sans concaténation de strings utilisateur (les filtres sont des IDs numériques ou des dates validées)

---

## Notes techniques

- La base couvre des données de 2000 à 2027 (réservations futures déjà saisies)
- Les durées sont calculées via `DATEDIFF(MINUTE, M02_DATE_DEBUT, M02_DATE_FIN)` — les dates incluent l'heure
- Filtre systématique des états Annulé (1) et Refusé (2) pour les calculs d'occupation
- La pagination backend utilise `OFFSET … FETCH NEXT … ROWS ONLY` (SQL Server 2012+)
- Port backend : **3850** — Port frontend : **3851** (Docker) / **5173** (dev)
