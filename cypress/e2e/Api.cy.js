/*
 * Fichier : Api.cy.js
 * Tests API (uniquement des appels à l'API avec cy.request, aucune interaction avec le site)
 *
 * Vérification préalable (before) : /api/health répond 200 avec { status: "ok" }
 *   → si elle échoue, le serveur est éteint (ce n'est pas un problème d'identifiants ni de code)
 *
 * CT-API-01a : la connexion renvoie un jeton
 * CT-API-01b : le panier est accessible avec le jeton
 * CT-API-01c : un produit ajouté au panier est bien enregistré
 *              (l'appel PUT /orders/add remplace le clic sur « Ajouter au panier »)
 * CT-API-01d : le panier est refusé avant connexion (403 attendu)
 * CT-API-01e : l'ajout au panier se fait en POST
 * CT-API-01f : les données de l'utilisateur sont refusées avant connexion (403 attendu)
 * CT-API-02  : la fiche d'un produit est renvoyée par son id (GET /products/{id})
 * CT-API-03  : la connexion d'un utilisateur inconnu est refusée (401)
 * CT-API-04  : un produit en rupture de stock ne peut pas être ajouté au panier
 *
 * Résultats attendus à l'exécution (5 passants, 4 non passants) :
 *  - CT-API-01a : PASSANT
 *  - CT-API-01b : PASSANT
 *  - CT-API-01c : PASSANT
 *  - CT-API-01d : NON PASSANT - l'API renvoie 401 au lieu de 403
 *  - CT-API-01e : NON PASSANT - l'API refuse le POST (405) et n'accepte que le PUT
 *  - CT-API-01f : NON PASSANT - l'API renvoie 500 (erreur serveur) au lieu de 403
 *  - CT-API-02  : PASSANT
 *  - CT-API-03  : PASSANT
 *  - CT-API-04  : NON PASSANT - l'API accepte l'ajout d'un produit à 0 en stock (200) et le stock devient négatif
 *
 * Compte de test : test2@test.fr / testtest
 * Préconditions : Docker lancé (API sur http://localhost:8081), base rechargée avec data/diay0794_ebb.sql
 */

describe('API', () => {
    const apiUrl = Cypress.expose('apiUrl')                                         // http://localhost:8081
    const nomProduit = 'Dans la forêt'
    let token                                                                       // jeton de connexion
    let idProduit                                                                   // id de « Dans la forêt »

    // ---------- Vérification préalable (une seule fois) : le serveur répond ----------

    before(() => {
        cy.request(`${apiUrl}/api/health`).then((reponse) => {
            expect(reponse.status, 'le serveur répond').to.eq(200)
            expect(reponse.body.status, 'état du serveur').to.eq('ok')
        })
    })

    // ---------- Préconditions communes : connexion + id du produit ----------

    beforeEach(() => {
        cy.request('POST', `${apiUrl}/login`, { username: 'test2@test.fr', password: 'testtest' })
            .then((reponse) => {
                token = reponse.body.token
            })

        cy.request(`${apiUrl}/products`).then((reponse) => {
            idProduit = reponse.body.find((p) => p.name === nomProduit).id
        })
    })

    // ---------- Fonction utilitaire (utilisée 3 fois) ----------

    // Récupère le panier de l'utilisateur connecté
    const getPanier = () =>
        cy.request({
            url: `${apiUrl}/orders`,
            headers: { Authorization: `Bearer ${token}` },
        })

    // ---------- Tests ----------

    // Résultat attendu à l'exécution : PASSANT
    it('CT-API-01a : la connexion renvoie un jeton', () => {
        cy.request('POST', `${apiUrl}/login`, { username: 'test2@test.fr', password: 'testtest' })
            .then((reponse) => {
                expect(reponse.status).to.eq(200)
                expect(reponse.body.token, 'jeton de connexion').to.be.a('string').and.not.be.empty
            })
    })

    // Résultat attendu à l'exécution : PASSANT
    it('CT-API-01b : le panier est accessible via l\'API avec le jeton', () => {
        getPanier().then((reponse) => {
            expect(reponse.status).to.eq(200)
            expect(reponse.body.orderLines).to.be.an('array')
        })
    })

    // Résultat attendu à l'exécution : PASSANT
    it('CT-API-01c : un produit ajouté au panier est bien enregistré', () => {
        let quantiteAvant

        // 1. Avant : quantité du produit dans le panier (0 s'il n'y est pas)
        getPanier().then((reponse) => {
            const ligne = reponse.body.orderLines.find((l) => l.product.id === idProduit)
            quantiteAvant = ligne ? ligne.quantity : 0
        })

        // 2. Ajouter 1 produit au panier (même appel que le bouton « Ajouter au panier »)
        cy.request({
            method: 'PUT',
            url: `${apiUrl}/orders/add`,
            headers: { Authorization: `Bearer ${token}` },
            body: { product: idProduit, quantity: 1 },
        }).its('status').should('eq', 200)

        // 3. Après : le produit est dans le panier, avec 1 de plus
        getPanier().then((reponse) => {
            const ligne = reponse.body.orderLines.find((l) => l.product.id === idProduit)
            expect(ligne, `"${nomProduit}" est dans le panier`).to.exist
            expect(ligne.quantity, 'quantité dans le panier').to.eq(quantiteAvant + 1)
        })
    })

    // Résultat attendu à l'exécution : NON PASSANT
    // Anomalie : l'API renvoie 401 au lieu de 403
    it('CT-API-01d : le panier est refusé avant connexion (403 attendu)', () => {
        cy.request({ url: `${apiUrl}/orders`, failOnStatusCode: false })            // pas de jeton
            .its('status').should('eq', 403)                                        // échoue aujourd'hui : l'API renvoie 401
    })

    // Résultat attendu à l'exécution : NON PASSANT
    // Anomalie : l'API refuse le POST (405), seul le PUT est accepté
    it('CT-API-01e : l\'ajout au panier se fait en POST', () => {
        cy.request({
            method: 'POST',
            url: `${apiUrl}/orders/add`,
            headers: { Authorization: `Bearer ${token}` },
            body: { product: idProduit, quantity: 1 },
            failOnStatusCode: false,
        }).its('status').should('eq', 200)                                          // échoue aujourd'hui : l'API renvoie 405
    })

    // Résultat attendu à l'exécution : NON PASSANT
    // Anomalie : l'API renvoie 500 (erreur serveur) au lieu de 403
    it('CT-API-01f : les données de l\'utilisateur sont refusées avant connexion (403 attendu)', () => {
        cy.request({ url: `${apiUrl}/me`, failOnStatusCode: false })                // pas de jeton
            .its('status').should('eq', 403)                                        // échoue aujourd'hui : l'API renvoie 500
    })

    // Résultat attendu à l'exécution : PASSANT
    it('CT-API-02 : la fiche d\'un produit est renvoyée par son id', () => {
        cy.request(`${apiUrl}/products/${idProduit}`).then((reponse) => {          // ex : /products/6
            expect(reponse.status).to.eq(200)
            expect(reponse.body.id, 'id du produit').to.eq(idProduit)
            expect(reponse.body.name, 'nom du produit').to.eq(nomProduit)
            expect(reponse.body.price, 'prix').to.be.a('number')
            expect(reponse.body.availableStock, 'stock').to.be.a('number')
        })
    })

    // Résultat attendu à l'exécution : PASSANT
    it('CT-API-03 : la connexion d\'un utilisateur inconnu est refusée (401)', () => {
        cy.request({
            method: 'POST',
            url: `${apiUrl}/login`,
            body: { username: 'inconnu@test.fr', password: 'mauvaismotdepasse' },
            failOnStatusCode: false,                                                // on attend une erreur
        }).its('status').should('eq', 401)
    })

    // Résultat attendu à l'exécution : NON PASSANT
    // Anomalie : l'API accepte l'ajout d'un produit à 0 en stock (200) et le stock devient négatif
    it('CT-API-04 : un produit en rupture de stock ne peut pas être ajouté au panier', () => {
        let idRupture

        // 1. Trouver un produit dont le stock est à 0 (« Chuchotements d'été » dans les données d'origine)
        cy.request(`${apiUrl}/products`).then((reponse) => {
            const produit = reponse.body.find((p) => p.availableStock === 0)
            expect(produit, 'un produit en rupture de stock existe').to.exist
            idRupture = produit.id
        })

        // 2. Essayer de l'ajouter au panier : l'API doit refuser (pas de 200)
        cy.then(() =>
            cy.request({
                method: 'PUT',
                url: `${apiUrl}/orders/add`,
                headers: { Authorization: `Bearer ${token}` },
                body: { product: idRupture, quantity: 1 },
                failOnStatusCode: false,
            })
        ).its('status').should('not.eq', 200)                                       // échoue aujourd'hui : l'API renvoie 200
    })
})
