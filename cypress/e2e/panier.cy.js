/*
 * Fichier : panier.cy.js
 * Tests fonctionnels (front uniquement : ce qu'un utilisateur voit à l'écran)
 *
 * Fonctionnalités couvertes, comme dans la recommandation :
 *  - CT-FONC-01 : connexion (formulaire, saisie des identifiants, bouton panier visible)
 *  - CT-FONC-02 : affichage des produits (les 8 produits, puis pour chacun : image, description, prix, stock)
 *  - CT-FONC-03 : panier (connexion si besoin, stock > 1, ajout au panier, baisse du stock,
 *                 limites de quantité -5 et 21)
 *  - CT-FONC-04 : affichage des produits sur la page d'accueil (image, description, bouton Consulter)
 *
 * Résultats attendus à l'exécution (2 passants, 2 non passants) :
 *  - CT-FONC-01 : PASSANT
 *  - CT-FONC-04 : PASSANT
 *  - CT-FONC-02 : NON PASSANT - « Sentiments printaniers » a un stock négatif (-8)
 *  - CT-FONC-03 : NON PASSANT - une quantité de 21 est acceptée alors que le maximum attendu est 20,
 *                 et le stock devient négatif (échec à l'étape 7 ; la limite -5 est bien refusée)
 *
 * Compte de test : test2@test.fr / testtest
 * Préconditions : Docker lancé (API sur http://localhost:8081), front lancé (http://localhost:4200),
 *                 base rechargée avec data/diay0794_ebb.sql (l'ajout au panier diminue réellement le stock)
 */

describe('Fonctionnalités', () => {

    // Résultat attendu à l'exécution : PASSANT
    it('CT-FONC-01 : connexion - l\'utilisateur se connecte et voit le bouton panier', () => {
        cy.visit('/')

        // 1. Cliquer sur le bouton de connexion
        cy.get('[data-cy="nav-link-login"]').should('be.visible').click()

        // 2. La page de connexion avec le formulaire s'affiche, vérification des champs et boutons
        cy.url().should('include', '/login')
        cy.contains('h1', 'Se connecter').should('be.visible')
        cy.get('[data-cy="login-form"]').should('be.visible')
        cy.get('[data-cy="login-input-username"]').should('be.visible')
        cy.get('[data-cy="login-input-password"]').should('be.visible')
        cy.get('[data-cy="login-submit"]').should('be.visible')

        // 3. Entrer l'email et le mot de passe, puis valider
        cy.get('[data-cy="login-input-username"]').type('test2@test.fr')
        cy.get('[data-cy="login-input-password"]').type('testtest')
        cy.get('[data-cy="login-submit"]').click()

        // 4. On est connecté et on voit le bouton panier
        cy.url().should('eq', `${Cypress.config('baseUrl')}/#/`)                    // retour sur l'accueil
        cy.get('[data-cy="nav-link-cart"]').should('be.visible').and('contain', 'Mon panier')
        cy.get('[data-cy="nav-link-logout"]').should('be.visible').and('contain', 'Déconnexion')
        cy.get('[data-cy="nav-link-login"]').should('not.exist')                    // le lien Connexion a disparu
    })



    // Résultat attendu à l'exécution : PASSANT
    it('CT-FONC-04 : affichage des produits sur la page d\'accueil - image, description et bouton Consulter', () => {
        // 1. Chargement de la page d'accueil
        cy.visit('/')
        cy.url().should('eq', `${Cypress.config('baseUrl')}/#/`)
        cy.contains('h1', 'Il y en a pour tous les gouts').should('be.visible')
        cy.contains('h2', 'Notre sélection pour toi').should('be.visible')

        // 2. L'accueil affiche une sélection de 3 produits (choisis au hasard à chaque visite)
        cy.get('[data-cy="product-home"]', { timeout: 10000 }).should('have.length', 3)

        // 3. Chaque produit affiché a une image, un nom, une description, un prix et un bouton « Consulter »
        cy.get('[data-cy="product-home"]').each(($produit) => {
            cy.wrap($produit).within(() => {
                cy.get('[data-cy="product-home-img"]')
                    .should('be.visible')
                    .and(($img) => expect($img[0].naturalWidth).to.be.greaterThan(0))  // image réellement chargée
                cy.get('[data-cy="product-home-name"]').invoke('text').should('not.be.empty')
                cy.get('[data-cy="product-home-ingredients"]').invoke('text').should('not.be.empty') // description
                cy.get('[data-cy="product-home-price"]').should('contain', '€')
                cy.get('[data-cy="product-home-link"]').should('be.visible').and('contain', 'Consulter')
            })
        })
    })



    // Résultat attendu à l'exécution : NON PASSANT
    // Anomalie : « Sentiments printaniers » affiche un stock négatif (-8 en stock)
    it('CT-FONC-02 : affichage des produits - chaque produit affiche image, description, prix et stock', () => {
        const produits = []                                     // liste vide, remplie à partir de la page
        const anomalies = []                                    // les stocks négatifs trouvés

        // La page Produits affiche bien les 8 produits
        cy.visit('/#/products')
        cy.get('[data-cy="product"]', { timeout: 10000 }).should('have.length', 8)

        // On lit le nom et le prix de chaque produit affiché, et on les range dans la liste
        cy.get('[data-cy="product"]').each(($miniProduct) => {
            produits.push({
                nom: $miniProduct.find('[data-cy="product-name"]').text().trim(),
                prix: $miniProduct.find('[data-cy="product-price"]').text().trim(),
            })
        })

        // Pour chaque produit de la liste (cy.then : on attend que la liste soit remplie)
        cy.then(() => {
            produits.forEach((produit) => {

                // 1. Sur la page Produits, cliquer sur « Consulter » du produit
                cy.visit('/#/products')
                cy.contains('[data-cy="product"]', produit.nom, { matchCase: false })
                    .find('[data-cy="product-link"]')
                    .click()

                // 2. On est sur la bonne fiche
                cy.get('[data-cy="detail-product-name"]').should('have.text', produit.nom)

                // 3. Image : visible et chargée
                cy.get('[data-cy="detail-product-img"]')
                    .should('be.visible')
                    .and(($img) => expect($img[0].naturalWidth).to.be.greaterThan(0))

                // 4. Description : visible et non vide
                cy.get('[data-cy="detail-product-description"]')
                    .should('be.visible')
                    .invoke('text').should('not.be.empty')

                // 5. Prix : le même que sur la page Produits
                cy.get('[data-cy="detail-product-price"]').should('have.text', produit.prix)

                // 6. Stock : affiché et jamais négatif
                cy.get('[data-cy="detail-product-stock"]')
                    .should('be.visible')
                    .invoke('text').should('match', /^-?\d+ en stock$/)
                    .then((texte) => {
                        const stock = Number(texte.match(/^(-?\d+) en stock$/)[1])  // « -8 en stock » devient -8
                        if (stock < 0) {                                            // TEST DU NÉGATIF : en dessous de zéro ?
                            // Oui : on note le problème dans la liste et on continue avec le produit suivant
                            // (si on arrêtait ici, les produits suivants ne seraient pas vérifiés)
                            anomalies.push(`${produit.nom} : stock négatif (${stock})`)
                        }
                    })
            })
        })

        // À la fin : la liste des problèmes notés doit être VIDE (= aucun stock négatif trouvé).
        // Sinon le test échoue et affiche les problèmes, ex : « Sentiments printaniers : stock négatif (-8) »
        cy.then(() => {
            expect(anomalies, anomalies.join(' | ')).to.be.empty
        })
    })



    // Résultat attendu à l'exécution : NON PASSANT (à l'étape 7, limite haute)
    // Anomalie : une quantité de 21 est acceptée, l'utilisateur est redirigé vers le panier
    //            et le stock devient négatif. Les étapes 1 à 6 (dont la limite -5) passent.
    it('CT-FONC-03 : panier - ajout, mise à jour du stock et limites de quantité', () => {
        cy.visit('/')

        // 1. Est-ce qu'on est connecté ? (éléments visuels du front)
        cy.url().should('eq', `${Cypress.config('baseUrl')}/#/`)                    // on est sur la page d'accueil
        cy.contains('h1', 'Il y en a pour tous les gouts').should('be.visible')     // le titre de l'accueil est affiché
        cy.get('[data-cy="nav-link-home"]').should('be.visible')                    // le menu est affiché
        cy.get('body').then(($body) => {
            // le bouton Déconnexion n'existe que si on est connecté
            const estConnecte = $body.find('[data-cy="nav-link-logout"]').length > 0

            // 2. Si on n'est pas connecté : on se connecte
            if (!estConnecte) {
            cy.get('[data-cy="nav-link-login"]').click()
            cy.url().should('include', '/login')
            cy.get('[data-cy="login-input-username"]').type('test2@test.fr')
            cy.get('[data-cy="login-input-password"]').type('testtest')
            cy.get('[data-cy="login-submit"]').click()
            }
        })

        // 3. Cliquer sur un des produits : son stock doit être supérieur à 1
        const nomProduit = 'Mousse de rêve'
        const quantite = 1          // nombre de produits ajoutés au panier
        let stockAvant              // le stock lu avant l'ajout, réutilisé à l'étape 5

        cy.get('[data-cy="nav-link-logout"]').should('be.visible')                 // on attend la fin de la connexion
        cy.get('[data-cy="nav-link-products"]').click()                            // aller sur la page Produits
        cy.url().should('include', '/products')
        cy.contains('[data-cy="product"]', nomProduit, { matchCase: false })        // trouver le produit dans la liste
            .find('[data-cy="product-link"]')
            .click()                                                                // cliquer sur « Consulter »
        cy.url().should('match', /\/products\/\d+$/)                                // on est sur la fiche du produit
        cy.get('[data-cy="detail-product-name"]').should('have.text', nomProduit)

        // Le champ de disponibilité du produit est présent et visible
        cy.get('[data-cy="detail-product-stock"]')
            .should('be.visible')
            .and('contain', 'en stock')

        cy.get('[data-cy="detail-product-stock"]')
            .invoke('text')
            .should('match', /^-?\d+ en stock$/)                                    // on attend que le stock soit chargé
            .then((texte) => {
                stockAvant = Number(texte.match(/^(-?\d+) en stock$/)[1])           // « 14 en stock » devient 14
                expect(stockAvant, `stock de "${nomProduit}"`).to.be.greaterThan(1) // le stock doit être > 1
            })

        // 4. Cliquer sur « Ajouter au panier » et vérifier que le produit est dans le panier
        cy.get('[data-cy="detail-product-quantity"]').clear().type(String(quantite)) // quantité : 1
        cy.get('[data-cy="detail-product-add"]').click()                           // clic sur « Ajouter au panier »
        cy.url().should('include', '/cart')                                         // on arrive sur le panier
        cy.contains('[data-cy="cart-line"]', nomProduit, { matchCase: false })      // la ligne du produit existe
            .should('be.visible')

        // 5. Retourner sur la fiche du produit : le stock doit avoir diminué de la quantité ajoutée
        cy.go('back')                                                               // bouton « Retour » du navigateur
        cy.url().should('match', /\/products\/\d+$/)                                // on est revenu sur la fiche
        cy.get('[data-cy="detail-product-name"]').should('have.text', nomProduit)
        cy.get('[data-cy="detail-product-stock"]').should(($stock) => {
            expect($stock.text()).to.eq(`${stockAvant - quantite} en stock`)       // ex : 14 - 1 = « 13 en stock »
        })

        // 6. Limite basse : un chiffre négatif ne doit pas être ajouté au panier
        cy.get('[data-cy="detail-product-quantity"]').clear().type('-5')
        cy.get('[data-cy="detail-product-add"]').click()
        cy.wait(1000)                                                               // laisse le temps à une éventuelle redirection
        cy.url().should('match', /\/products\/\d+$/)                                // on est toujours sur la fiche

        // 7. Limite haute : un chiffre supérieur à 20 ne doit pas être ajouté au panier
        cy.get('[data-cy="detail-product-quantity"]').clear().type('21')
        cy.get('[data-cy="detail-product-add"]').click()
        cy.wait(1000)
        cy.url().should('match', /\/products\/\d+$/)                                // on est toujours sur la fiche




    })
})
