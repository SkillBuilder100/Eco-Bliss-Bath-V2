<div align="center">

# OpenClassrooms - Eco-Bliss-Bath
</div>

<p align="center">
    <img src="https://img.shields.io/badge/MariaDB-v11.7.2-blue">
    <img src="https://img.shields.io/badge/Symfony-v6.2-blue">
    <img src="https://img.shields.io/badge/Angular-v13.3.0-blue">
    <img src="https://img.shields.io/badge/Cypress-v16.2-green">
    <img src="https://img.shields.io/badge/docker--build-passing-brightgreen">
  <br><br><br>
</p>

Site e-commerce de savons solides éco-responsables, avec ses tests automatisés Cypress.

## Sommaire

1. [Prérequis](#prérequis)
2. [Installation](#installation)
3. [Démarrer l'application](#démarrer-lapplication)
4. [Lancer les tests](#lancer-les-tests)
5. [Générer le rapport](#générer-le-rapport)
6. [Tests couverts](#tests-couverts)
7. [Structure du projet](#structure-du-projet)

## Prérequis

- [Docker](https://www.docker.com/) (Docker Desktop doit être lancé)
- [Node.js](https://nodejs.org/) 16 ou plus récent
- [Git](https://git-scm.com/)

## Installation

Clonez le projet :

```bash
git clone https://github.com/SkillBuilder100/Eco-Bliss-Bath-V2.git
cd Eco-Bliss-Bath-V2
```

Installez les dépendances du frontend :

```bash
cd frontend
npm install
cd ..
```

Installez Cypress et le générateur de rapport (à la racine du projet) :

```bash
npm install
```

## Démarrer l'application

Les tests ont besoin que l'API **et** le frontend tournent.

**1. Démarrez l'API et la base de données** (à la racine) :

```bash
docker compose up -d
```

L'API répond sur http://localhost:8081. La documentation Swagger est sur http://localhost:8081/api/doc.

**2. Démarrez le frontend** (dans un autre terminal) :

```bash
cd frontend
npm start
```

Le site répond sur http://localhost:4200.

> Avec Node 17 ou plus récent, Angular 13 peut afficher l'erreur `ERR_OSSL_EVP_UNSUPPORTED`.
> Lancez alors : `NODE_OPTIONS=--openssl-legacy-provider npm start`

## Lancer les tests

Toutes les commandes se lancent **à la racine** du projet, application démarrée.

### Avec l'interface Cypress

```bash
npm run cy:open
```

Choisissez **E2E Testing**, un navigateur, puis cliquez sur un fichier de test.

### En ligne de commande

Tous les tests :

```bash
npm run cy:run
```

Une seule catégorie :

| Commande | Tests lancés |
|---|---|
| `npm run test:api` | Tests de l'API |
| `npm run test:smoke` | Smoke tests |
| `npm run test:xss` | Faille XSS |
| `npm run test:fonctionnels` | Connexion et panier |

### Repartir d'une base propre

Les tests modifient les données (stock, panier, avis). Pour retrouver les données d'origine :

```bash
docker compose down
rm -rf ./mysql
docker compose up -d
```

## Générer le rapport

Le rapport HTML est créé automatiquement à chaque `npm run cy:run`.

```bash
npm run cy:run
open cypress/reports/index.html
```

Sous Windows, remplacez `open` par `start`.

Le rapport contient :
- le résultat de chaque test (réussi / échoué) ;
- des graphiques de synthèse ;
- une capture d'écran de chaque test en échec.

## Tests couverts

| Catégorie | Fichier | Contenu |
|---|---|---|
| API | `cypress/e2e/api/login.cy.js` | Connexion : utilisateur inconnu (401), utilisateur connu (200 + token) |
| API | `cypress/e2e/api/orders.cy.js` | Panier sans connexion (401), contenu du panier, ajout d'un produit disponible, ajout d'un produit en rupture, méthode POST |
| API | `cypress/e2e/api/products.cy.js` | Fiche produit, produit inexistant (404), stocks positifs |
| API | `cypress/e2e/api/reviews.cy.js` | Ajout d'un avis connecté (200) et non connecté (401) |
| Smoke | `cypress/e2e/smoke.cy.js` | Champs et bouton de connexion, bouton d'ajout au panier une fois connecté |
| Sécurité | `cypress/e2e/xss.cy.js` | Faille XSS dans les avis (API et formulaire) |
| Fonctionnel | `cypress/e2e/fonctionnels/connexion.cy.js` | Connexion valide, identifiants incorrects, champs vides, déconnexion |
| Fonctionnel | `cypress/e2e/fonctionnels/panier.cy.js` | Ajout au panier et baisse du stock, quantités limites (-1, 21), produit en rupture |

Certains tests échouent volontairement : ils révèlent des anomalies de l'application, détaillées dans le bilan de campagne de test.

## Structure du projet

```
Eco-Bliss-Bath-V2/
├── cypress/
│   ├── e2e/
│   │   ├── api/             # Tests de l'API
│   │   ├── fonctionnels/    # Tests connexion et panier
│   │   ├── smoke.cy.js      # Smoke tests
│   │   └── xss.cy.js        # Test de faille XSS
│   ├── fixtures/            # Données de test (utilisateurs, produits, avis)
│   └── support/
│       └── commands.js      # Commandes réutilisables (connexion, panier…)
├── cypress.config.js        # Configuration Cypress et du rapport
├── data/                    # Données initiales de la base
├── docker-compose.yml       # API + base de données
├── frontend/                # Application Angular
└── package.json             # Scripts de test
```

### Compte de test

| Email | Mot de passe |
|---|---|
| test2@test.fr | testtest |
