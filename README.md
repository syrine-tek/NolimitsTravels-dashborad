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

Copiez `backend/.env.example` vers `backend/.env`, puis renseignez `MONGO_URI`. Ne publiez jamais le fichier `.env` ni ses valeurs.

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

L’API expose `/api/health`, la recherche de lieux `/api/locations?search=...`, les routes CRUD `/api/clients`, `/api/reservations`, `/api/cashbook` et `/api/documents`, ainsi que `/api/settings` pour le profil de l’agence.

## Redéploiement Vercel et Render

Déployez d’abord l’API sur Render et attendez que son contrôle de santé réponde correctement. Utilisez ensuite l’URL réellement affichée par Render pour configurer le frontend Vercel. Les URL peuvent différer des anciens déploiements supprimés.

### 1. Render (backend)

- Dans Render, choisissez **New > Blueprint** et sélectionnez le dépôt. Le fichier `render.yaml` configure le service Web avec `backend` comme répertoire racine, `npm install` comme build, `npm start` comme démarrage et `/api/health` comme contrôle de santé.
- Lorsque Render le demande, renseignez `MONGO_URI` avec l’URI MongoDB Atlas et `CLIENT_URL` avec l’origine exacte de votre site Vercel (par exemple `https://votre-projet.vercel.app`, sans chemin ni slash final).
- Attendez que le service soit **Live**. Dans **Settings**, copiez son URL publique, puis vérifiez `https://<URL-RENDER>/api/health`. Il faut obtenir une réponse JSON avec HTTP 200 et `"database":"Connected"`.
- Si vous créez plutôt le service manuellement, utilisez le répertoire racine `backend`, la commande de build `npm install` et la commande de démarrage `npm start`. Ajoutez `NODE_ENV=production`, `CLIENT_URL` et `MONGO_URI`; Render fournit `PORT`.

### 2. Vercel (frontend)

- Importez le même dépôt dans Vercel et définissez **Root Directory** sur `frontend`. Utilisez `npm run build` pour la commande de build et `dist` comme répertoire de sortie.
- Ajoutez `VITE_API_URL` aux variables d’environnement **Production** (et **Preview** si vous déployez des previews). Sa valeur doit être l’URL Render copiée à l’étape précédente, suivie de `/api`, par exemple `https://votre-api.onrender.com/api`.
- Redéployez Vercel après avoir enregistré la variable : Vite l’intègre au build. Ne mettez ni `MONGO_URI` ni un mot de passe dans Vercel ou dans le frontend.

Après chaque déploiement, testez d’abord `https://<URL-RENDER>/api/health`, puis ouvrez le site Vercel. Une réponse Render `404` avec `x-render-routing: no-server` signifie que l’URL ne pointe pas sur le service Web actif; vérifiez son URL dans Render, son état **Live** et son déploiement. Une réponse `Route not found` depuis Express indique plutôt que le service répond mais que le chemin demandé n’est pas déclaré.

## Commandes utiles

```bash
cd frontend
npm run lint       # Vérifier le frontend avec ESLint
npm run build      # Générer la version de production dans frontend/dist/
npm run preview    # Prévisualiser le build de production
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
render.yaml            Configuration Blueprint Render
```

Les éditeurs de documents affichent un aperçu imprimable ; l’impression ou l’export PDF utilise la boîte de dialogue du navigateur.

## Données et sécurité

Les clients, réservations, opérations de caisse, paramètres de l’agence et documents sont enregistrés dans MongoDB via le backend. Les anciennes données présentes dans les clés métier du `localStorage` sont importées au premier chargement, puis supprimées après une migration réussie. La langue de l’interface reste une préférence locale.

L’API ne comprend pas encore de système d’authentification. Gardez le backend privé et ne l’exposez pas à Internet avant d’ajouter une authentification et des contrôles d’accès. Le champ du mot de passe Schengen est transmis et conservé dans la base sans chiffrement applicatif ; n’y saisissez pas de mot de passe sensible avant de mettre en place le chiffrement.
