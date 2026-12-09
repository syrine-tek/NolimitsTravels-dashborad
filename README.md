# No Limits Docs

Application web de gestion destinée à une agence de voyages. Elle permet de gérer les clients, les réservations et de préparer des documents de voyage et de comptabilité.

## Fonctionnalités

- **Tableau de bord** : accès aux modules, résumé de l’activité et aperçu des documents.
- **Clients** : création, recherche, modification et suppression de fiches. Une fiche peut contenir les coordonnées, le montant, l’état de paiement et le type de prestation. Des champs complémentaires sont disponibles pour les visas Thaïlande et Schengen.
- **Réservations** : création, recherche, modification et suppression de réservations liées à un client. Trois catégories sont disponibles : réservation hôtel, réservation Booking et billet d’avion. Les réservations Booking permettent d’indiquer la date de confirmation ou d’annulation. Pour les hôtels, le champ ville/région propose une recherche parmi les villes, régions et pays du monde ; les trajets de billets restent saisissables librement.
- **Caisse** : journal quotidien des entrées et sorties d’argent, avec catégorie, description, personne concernée et mode de paiement. Les recettes, dépenses et le solde net sont calculés pour la date sélectionnée.
- **Factures et devis** : sélection d’un client enregistré, calcul des totaux, puis sauvegarde dans MongoDB. Les numéros FAC et DEV suivent chacun une séquence annuelle attribuée par le backend ; après chaque nouvelle sauvegarde, le formulaire prépare le numéro suivant.
- **Contrat de voyage** : saisie des participants, du séjour, des prestations, des prix, des échéances et des conditions, avec aperçu imprimable.
- **Voucher hôtel** : préparation d’un bon de réservation avec informations client, hôtel, séjour et photo facultative.
- **Archives des documents** : consultation et filtrage des factures, devis, contrats et vouchers enregistrés ; accès direct depuis le message de confirmation après sauvegarde.
- **Paramètres** : modification du profil de l’agence et de la langue.
- **Langues** : français, anglais et arabe.

## Démarrer le projet

Prérequis : Node.js, npm et une base MongoDB accessible.

Copiez `backend/.env.example` vers `backend/.env`, puis renseignez `MONGO_URI`, `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `JWT_SECRET` et `SCHENGEN_PASSWORD_ENCRYPTION_KEY`. Pour Atlas, utilisez la chaîne standard `mongodb://` fournie par Atlas, pas la chaîne SRV `mongodb+srv://`; le backend refuse les URI SRV pour éviter un avis de sécurité du pilote MongoDB. Aucun identifiant administrateur par défaut n'est fourni. Le mot de passe administrateur doit contenir au moins 8 caractères. Générez son hash dans un terminal interactif avec `cd backend` puis `npm run create-admin-password-hash`; la saisie n'est pas affichée. Générez les deux clés avec `node -p "require('node:crypto').randomBytes(48).toString('base64url')"` pour `JWT_SECRET` et `node -p "require('node:crypto').randomBytes(32).toString('base64url')"` pour `SCHENGEN_PASSWORD_ENCRYPTION_KEY`. Ne publiez jamais le fichier `.env` ni ses valeurs.

Dans un premier terminal :

```bash
cd backend
npm install
npm run dev
```

Dans un second terminal :

```bash
cd frontend
npm install
npm run dev
```

Vite affiche l’adresse locale à ouvrir dans un navigateur. En développement, les appels `/api` sont transmis au backend sur `http://localhost:5000`. Pour un autre déploiement, définissez `VITE_API_URL` au moment de la compilation.

Après avoir configuré les variables d’authentification, connectez-vous avec `ADMIN_EMAIL` et le mot de passe correspondant au hash généré. Les jetons d’accès sont conservés uniquement en mémoire et expirent après une heure; un rechargement de page nécessite une nouvelle connexion.

L’API expose publiquement `/api/health` et `/api/auth/login`. Les routes `/api/locations`, les routes CRUD `/api/clients`, `/api/reservations`, `/api/cashbook`, `/api/documents` et `/api/settings` exigent une authentification.

## Déploiement sur deux projets Vercel

Les deux projets Vercel peuvent utiliser le même dépôt GitHub. Aucun `vercel.json` n’est requis : Vercel détecte Express dans le backend et Vite dans le frontend.

### 1. Projet backend

- Importez le dépôt dans Vercel et choisissez `backend` comme **Root Directory**. Utilisez le runtime Node.js 22.x et laissez Vercel détecter l’application Express; `server.js` exporte uniquement l’application. `local.js` sert à l’exécution locale. Aucun `vercel.json` n’est nécessaire.
- Dans **Settings > Environment Variables**, configurez `MONGO_URI`, `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `JWT_SECRET`, `SCHENGEN_PASSWORD_ENCRYPTION_KEY` et `CLIENT_URL`. `CLIENT_URL` doit être l’origine HTTPS exacte du frontend de production, sans chemin ni slash final. L’API n’autorise qu’une origine frontend.
- Déployez puis vérifiez `https://<URL-BACKEND-VERCEL>/api/health`. Attendez HTTP 200 et `"database":"Connected"` avant de publier le frontend.

### 2. Projet frontend

- Importez le même dépôt dans un second projet Vercel et choisissez `frontend` comme **Root Directory**. Sélectionnez Vite (ou laissez la détection automatique), la commande `npm run build` et le répertoire de sortie `dist`; choisissez aussi Node.js 22.x pour le build.
- Configurez `VITE_API_URL` avec l’URL HTTPS du backend, suivie de `/api`, par exemple `https://<URL-BACKEND-VERCEL>/api`. Le build de production échoue si cette URL est absente, non HTTPS, locale ou si elle ne se termine pas par `/api`.
- Copiez l’origine de production du frontend dans `CLIENT_URL` du projet backend, puis redéployez le backend et le frontend. Pour les Preview Deployments, n’autorisez pas automatiquement tous les domaines `*.vercel.app`; ajoutez une origine seulement si elle est réellement nécessaire.

Ne mettez pas `MONGO_URI`, le mot de passe administrateur, son hash, `JWT_SECRET` ou la clé de chiffrement dans le frontend. Vercel injecte ces variables au backend; `VITE_API_URL` est la seule variable d’environnement frontend requise.

## Commandes utiles

```bash
cd frontend
npm ci
npm run lint       # Vérifier le frontend avec ESLint
npm run build      # Générer la version de production dans frontend/dist/
```

Le build de production requiert une variable `VITE_API_URL` HTTPS terminant par `/api`; définissez-la avant `npm run build`.

Pour démarrer l’aperçu local, lancez le backend dans un autre terminal, puis :

```bash
cd frontend
npm run preview
```

Tests backend :

```bash
cd backend
npm ci
npm test           # Tests d'authentification et de protection API
node --check server.js
node --check routes/api.js
```

## Organisation du code

```text
frontend/
  src/
    App.jsx            Chargement des données depuis l’API et navigation
    api.js             Client HTTP pour l’API backend
    main.jsx           Point d’entrée React
    components/        Barre de navigation, menu et sélecteur client
    pages/             Clients, réservations et éditeurs de documents
    style/             Feuilles de style propres aux pages
    i18n/              Traductions de l’interface (français, anglais, arabe)
    assets/            Images et logo
  public/
  package.json
backend/
  server.js
  routes/
  models/
render.yaml            Ancienne configuration Render (non utilisée par Vercel)
```

Les éditeurs de documents affichent un aperçu imprimable ; l’impression ou l’export PDF utilise la boîte de dialogue du navigateur.

## Données et sécurité

Les clients, réservations, opérations de caisse, paramètres de l’agence et documents sont enregistrés dans MongoDB via le backend. Les anciennes données présentes dans les clés métier du `localStorage` sont importées au premier chargement, puis supprimées après une migration réussie. La langue de l’interface reste une préférence locale.

Les routes de données nécessitent un jeton Bearer signé et expirant; la connexion est limitée en fréquence et le CORS accepte uniquement `CLIENT_URL`. Le limiteur en mémoire est propre à chaque instance serverless; configurez aussi une règle de limitation partagée avec Vercel Firewall ou un stockage externe si une protection globale contre les tentatives de connexion est nécessaire. Les nouvelles valeurs du champ mot de passe Schengen sont chiffrées en AES-256-GCM avant leur stockage. Les anciennes valeurs éventuellement enregistrées en clair ne sont ni lues ni modifiées par ce changement, conformément à la consigne de préserver les données. Si de telles valeurs existent, elles restent un risque jusqu’à leur rotation ou à une migration expressément autorisée.
