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

Configurez les variables `MONGO_URI`, `CLIENT_URL`, `PORT` et `NODE_ENV` dans `backend/.env`. Ne publiez pas ce fichier ni ses valeurs.

Dans un premier terminal :

```bash
cd backend
npm install
npm run dev
```

Dans un second terminal, à la racine du projet :

```bash
npm install
npm run dev
```

Vite affiche l’adresse locale à ouvrir dans un navigateur. En développement, les appels `/api` sont transmis au backend sur `http://localhost:5000`. Pour un autre déploiement, définissez `VITE_API_URL` au moment de la compilation.

L’API expose `/api/health`, la recherche de lieux `/api/locations?search=...`, les routes CRUD `/api/clients`, `/api/reservations`, `/api/cashbook` et `/api/documents`, ainsi que `/api/settings` pour le profil de l’agence.

## Déploiement Vercel et Render

### Vercel (frontend)

- Répertoire du projet : racine du dépôt.
- Build command : `npm run build`.
- Output directory : `dist`.
- Définir `VITE_API_URL` dans les variables d’environnement Production (et Preview si nécessaire) :
  `https://nolimitstravels-dashboard.onrender.com/api`
- Redéployer après toute modification de cette variable : Vite l’intègre au build. Ne pas ajouter de slash final.

### Render (backend)

- Créer un Web Service avec **Root Directory** `backend`.
- Build command : `npm install`.
- Start command : `npm start`.
- Définir `MONGO_URI` (URI MongoDB Atlas, à garder secrète), `CLIENT_URL` avec la valeur exacte `https://nolimits-travels-dashborad.vercel.app`, et `NODE_ENV=production`. Render fournit lui-même `PORT`.

Après déploiement, vérifier `https://nolimitstravels-dashboard.onrender.com/api/health`. Une réponse JSON avec le statut de la base est attendue. Si cette URL renvoie 404, vérifier le service Render sélectionné, sa branche, son répertoire racine (`backend`) et le dernier déploiement : la route existe dans le backend de ce dépôt.

## Commandes utiles

```bash
npm run lint       # Vérifier le code avec ESLint
npm run build      # Générer la version de production dans dist/
npm run preview    # Prévisualiser le build de production
```

## Organisation du code

```text
src/
  App.jsx              Chargement des données depuis l’API et navigation
  api.js               Client HTTP pour l’API backend
  main.jsx             Point d’entrée React
  components/          Barre de navigation, menu et sélecteur client
  pages/               Clients, réservations et éditeurs de documents
  style/               Feuilles de style propres aux pages
  i18n/                Traductions de l’interface (français, anglais, arabe)
  assets/              Images et logo
```

Les éditeurs de documents affichent un aperçu imprimable ; l’impression ou l’export PDF utilise la boîte de dialogue du navigateur.

## Données et sécurité

Les clients, réservations, opérations de caisse, paramètres de l’agence et documents sont enregistrés dans MongoDB via le backend. Les anciennes données présentes dans les clés métier du `localStorage` sont importées au premier chargement, puis supprimées après une migration réussie. La langue de l’interface reste une préférence locale.

L’API ne comprend pas encore de système d’authentification. Gardez le backend privé et ne l’exposez pas à Internet avant d’ajouter une authentification et des contrôles d’accès. Le champ du mot de passe Schengen est transmis et conservé dans la base sans chiffrement applicatif ; n’y saisissez pas de mot de passe sensible avant de mettre en place le chiffrement.
