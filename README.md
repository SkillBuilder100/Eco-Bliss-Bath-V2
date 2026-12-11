<div align="center">

# OpenClassrooms - Eco-Bliss-Bath
</div>

<p align="center">
    <img src="https://img.shields.io/badge/MariaDB-v11.7.2-blue">
    <img src="https://img.shields.io/badge/Symfony-v6.2-blue">
    <img src="https://img.shields.io/badge/Angular-v13.3.0-blue">
    <img src="https://img.shields.io/badge/docker--build-passing-brightgreen">
  <br><br><br>
</p>

# Sommaire
1. [Prérequis](#prérequis)
2. [Installation du projet](#installation-du-projet)
3. [Démarrage du site](#démarrage-du-site)
4. [Installation de Cypress](#installation-de-cypress)
5. [Lancement des tests](#lancement-des-tests)
6. [Génération du rapport](#génération-du-rapport)
7. [Contenu des tests](#contenu-des-tests)
8. [Anomalies détectées](#anomalies-détectées)
9. [Remettre la base de données à zéro](#remettre-la-base-de-données-à-zéro)

# Prérequis
Installez ces outils avant de commencer :
- Docker (testé avec la version 29.9.3)
- NodeJs (testé avec la version 24.21.0) et npm
- Firefox (testé avec la version 161)

# Installation du projet
Clonez le projet :
```
git clone https://github.com/OpenClassrooms-Student-Center/Eco-Bliss-Bath-V2.git
cd Eco-Bliss-Bath-V2
```

# Démarrage du site

## 1. Démarrer l'API et la base de données
Depuis la racine du projet :
```
docker compose up -d
```
L'API est alors disponible sur http://localhost:8081.

Sa documentation Swagger est sur http://localhost:8081/api/doc.

## 2. Démarrer le frontend
Dans un autre terminal, allez dans le dossier `frontend` :
```
cd ./frontend
```
Installez les dépendances :
```
npm install
```
Démarrez le frontend :
```
npm start
```
Le site est alors disponible sur http://localhost:4200.

> Avec NodeJs 17 ou plus, le démarrage peut échouer avec l'erreur `ERR_OSSL_EVP_UNSUPPORTED`. Dans ce cas, lancez :
> ```
> NODE_OPTIONS=--openssl-legacy-provider npm start
> ```

# Installation de Cypress
Ouvrez un troisième terminal à la racine du projet.

Installez Cypress :
```
npm install
```
Vérifiez l'installation :
```
npx cypress verify
```

## Configuration
Les adresses utilisées par les tests sont dans `cypress.config.js` :
- `baseUrl` : adresse du site (http://localhost:4200)
- `expose.apiUrl` : adresse de l'API (http://localhost:8081)

Compte utilisé par les tests : `test2@test.fr` / `testtest`

# Lancement des tests

## Avant chaque lancement
1. Vérifiez que l'API tourne : http://localhost:8081/api/health doit afficher `{"status":"ok"}`.
2. Vérifiez que le site s'affiche sur http://localhost:4200.
3. Remettez la base de données à zéro (voir [la procédure](#remettre-la-base-de-données-à-zéro)).

Cette dernière étape est importante. Les tests du panier modifient réellement le stock. Sans remise à zéro, certains tests échouent pour de mauvaises raisons.

## Avec l'interface graphique
Cette méthode permet de voir les tests s'exécuter dans le navigateur.
```
npx cypress open
```
Choisissez **E2E Testing**, puis **Firefox**. Cliquez ensuite sur le fichier de tests à lancer.

## En ligne de commande
Les résultats s'affichent dans le terminal.

Lancez tous les tests d'un coup :
```
npx cypress run --browser firefox
```

Ou un seul fichier de tests :
```
npx cypress run --browser firefox --spec cypress/e2e/smoke.cy.js
npx cypress run --browser firefox --spec cypress/e2e/Connexion.cy.js
npx cypress run --browser firefox --spec cypress/e2e/panier.cy.js
npx cypress run --browser firefox --spec cypress/e2e/Api.cy.js
```

> Si Cypress ne démarre pas depuis le terminal de VS Code, ajoutez `env -u ELECTRON_RUN_AS_NODE` devant la commande :
> ```
> env -u ELECTRON_RUN_AS_NODE npx cypress run --browser firefox
> ```

# Génération du rapport
Cypress inclut le format de rapport **JUnit**. Il n'y a rien à installer.

## 1. Générer le rapport
Ajoutez l'option `--reporter` à la commande de lancement :
```
npx cypress run --browser firefox --reporter junit --reporter-options "mochaFile=cypress/results/resultats-[hash].xml"
```
Cette commande lance les 19 tests et crée le rapport.

## 2. Où trouver le rapport
- Un fichier `.xml` est créé par fichier de tests, dans le dossier `cypress/results`.
- Chaque fichier liste les tests, leur durée et le message d'erreur des tests non passants.
- Ce format peut être lu par un outil d'intégration continue (GitLab, Jenkins, GitHub Actions).

## 3. Les autres résultats
- **Résumé dans le terminal** : à la fin de chaque lancement, un tableau affiche le nombre de tests passants et non passants.
- **Captures d'écran** : pour chaque test non passant, Cypress prend une capture. Elle est enregistrée dans `cypress/screenshots`.

# Contenu des tests
Les tests sont dans le dossier `cypress/e2e`. Il y en a 19 au total.

| Fichier | Type | Nombre de tests | Ce qui est testé |
|---|---|---|---|
| `smoke.cy.js` | Smoke tests (front) | 2 | Présence des champs et boutons de connexion, présence du bouton « Ajouter au panier » une fois connecté |
| `Connexion.cy.js` | Fonctionnel (front) | 4 | Connexion d'un utilisateur et affichage du bouton panier |
| `panier.cy.js` | Fonctionnel (front) | 4 | Connexion, produits de la page d'accueil, affichage de chaque produit (image, description, prix, stock), panier (ajout, baisse du stock, limites de quantité -5 et 21) |
| `Api.cy.js` | API (`cy.request`) | 9 | Connexion, accès au panier, ajout au panier, accès sans connexion, fiche d'un produit, utilisateur inconnu, produit en rupture de stock |

Résultat attendu : **13 tests passants, 6 non passants**. Les 6 tests non passants signalent des anomalies du site.

# Anomalies détectées
Les tests non passants sont **volontaires**. Ils échoueront tant que l'anomalie n'est pas corrigée.

| ID | Test | Anomalie | Criticité |
|---|---|---|---|
| INC-01 | CT-FONC-03 | Une quantité de 21 est acceptée, le stock devient négatif | Critique |
| INC-06 | CT-API-04 | Un produit en rupture de stock peut être ajouté au panier | Critique |
| INC-02 | CT-API-01f | `GET /me` sans connexion renvoie une erreur 500 | Majeure |
| INC-03 | CT-FONC-02 | « Sentiments printaniers » affiche un stock négatif | Majeure |
| INC-04 | CT-API-01d | `GET /orders` sans connexion renvoie 401 au lieu de 403 | Mineure |
| INC-05 | CT-API-01e | L'ajout au panier refuse le POST (405), seul le PUT est accepté | Mineure |

Préconditions pour reproduire : base remise à zéro, compte `test2@test.fr` / `testtest`. Les tests de l'API se font dans Swagger (http://localhost:8081/api/doc).

## INC-01 : quantité supérieure à 20 acceptée (Critique)
**Pourquoi c'est une anomalie :** la quantité doit être comprise entre 1 et 20. Le site accepte 21, même au-delà du stock. Le stock devient alors négatif.

**Pour reproduire :**
1. Se connecter sur http://localhost:4200.
2. Aller sur **Produits**, puis cliquer sur **Consulter** pour « Mousse de rêve ».
3. Saisir `21` dans le champ quantité.
4. Cliquer sur **Ajouter au panier**.

**Résultat obtenu :** le produit est ajouté et on arrive sur le panier.

**Résultat attendu :** l'ajout est refusé et on reste sur la fiche du produit.

**Piste de correction :** contrôler la quantité (entre 1 et 20, et pas plus que le stock) dans le formulaire **et** dans l'API.

## INC-06 : produit en rupture de stock ajouté au panier (Critique)
**Pourquoi c'est une anomalie :** un produit à 0 en stock ne doit pas pouvoir être commandé.

**Pour reproduire :**
1. Dans Swagger, appeler `POST /login` avec le compte de test. Copier le jeton.
2. Cliquer sur **Authorize** et coller le jeton.
3. Appeler `GET /products`. Noter l'`id` du produit dont `availableStock` vaut 0 (« Chuchotements d'été »).
4. Appeler `PUT /orders/add` avec `{ "product": <id>, "quantity": 1 }`.

**Résultat obtenu :** code 200, le produit est ajouté et le stock devient négatif.

**Résultat attendu :** l'ajout est refusé (code 400 par exemple).

**Piste de correction :** dans l'API, vérifier le stock disponible avant d'ajouter un produit au panier.

## INC-02 : erreur 500 sur les données utilisateur sans connexion (Majeure)
**Pourquoi c'est une anomalie :** une erreur 500 signifie que le serveur plante. Un accès sans connexion doit être refusé proprement.

**Pour reproduire :**
1. Dans Swagger, sans cliquer sur **Authorize**, appeler `GET /me`.

**Résultat obtenu :** code 500.

**Résultat attendu :** code 403 (accès refusé).

**Piste de correction :** dans l'API, vérifier qu'un utilisateur est connecté avant de lire ses données.

## INC-03 : stock négatif affiché (Majeure)
**Pourquoi c'est une anomalie :** un stock ne peut pas être négatif. L'affichage induit le client en erreur.

**Pour reproduire :**
1. Aller sur http://localhost:4200, puis sur **Produits**.
2. Cliquer sur **Consulter** pour « Sentiments printaniers ».

**Résultat obtenu :** la fiche affiche « -8 en stock ».

**Résultat attendu :** un stock de 0 ou plus.

**Piste de correction :** corriger la donnée en base, et empêcher le stock de passer sous 0 (voir INC-01 et INC-06).

## INC-04 : code 401 au lieu de 403 sur le panier sans connexion (Mineure)
**Pourquoi c'est une anomalie :** le code renvoyé n'est pas celui attendu par le plan de test.

**Pour reproduire :**
1. Dans Swagger, sans cliquer sur **Authorize**, appeler `GET /orders`.

**Résultat obtenu :** code 401.

**Résultat attendu :** code 403.

**Piste de correction :** renvoyer 403, ou mettre à jour la règle attendue si 401 est le comportement voulu.

## INC-05 : l'ajout au panier refuse le POST (Mineure)
**Pourquoi c'est une anomalie :** le plan de test prévoit un ajout au panier en POST. L'API n'accepte que le PUT.

**Pour reproduire :**
1. Ouvrir Swagger : seule la route `PUT /orders/add` existe. Il n'y a pas de `POST /orders/add`.
2. Récupérer un jeton avec `POST /login` (voir INC-06, étape 1).
3. Envoyer le POST depuis un terminal, en remplaçant `<jeton>` et `<id>` :
```
curl -i -X POST http://localhost:8081/orders/add -H "Authorization: Bearer <jeton>" -H "Content-Type: application/json" -d '{"product": <id>, "quantity": 1}'
```

**Résultat obtenu :** code 405 (méthode non autorisée).

**Résultat attendu :** code 200, le produit est ajouté.

**Piste de correction :** accepter le POST sur `/orders/add`, ou mettre à jour la documentation et le plan de test.

# Remettre la base de données à zéro
Les tests du panier ajoutent réellement des produits et **diminuent le stock**. Rechargez les données d'origine avant et après chaque lancement :
```
docker exec bliss-bath-bdd mariadb -uroot -pjardin -e "DROP DATABASE jardin_actuel; CREATE DATABASE jardin_actuel;"
docker exec -i bliss-bath-bdd mariadb -uroot -pjardin jardin_actuel < data/diay0794_ebb.sql
```
