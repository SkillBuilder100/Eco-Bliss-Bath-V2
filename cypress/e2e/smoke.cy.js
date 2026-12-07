/*
 * Fichier : smoke.cy.js
 * Smoke tests (front uniquement : ce qu'un utilisateur voit à l'écran)
 *
 * Objectif : vérifier rapidement que les éléments essentiels du site sont présents,
 * avant de lancer les tests plus complets.
 *
 * CT-SMOKE-01 : les champs et boutons de connexion sont présents
 *               (bouton « Connexion » du menu, champ email, champ mot de passe, bouton « Se connecter »)
 * CT-SMOKE-02 : une fois connecté, le champ quantité et le bouton « Ajouter au panier »
 *               sont présents sur la fiche d'un produit
 *
 * Résultats attendus à l'exécution (2 passants, 0 non passant) :
 *  - CT-SMOKE-01 : PASSANT
 *  - CT-SMOKE-02 : PASSANT
 *
 * Compte de test : test2@test.fr / testtest
 * Préconditions : Docker lancé (API sur http://localhost:8081), front lancé (http://localhost:4200)
 */

describe('Smoke tests', () => {

  // Résultat attendu à l'exécution : PASSANT
  it('CT-SMOKE-01 : Vérifier la présence des champs et boutons de connexion', () => {
    cy.visit('/')

    // Le bouton Connexion est présent dans le menu
    cy.get('[data-cy="nav-link-login"]').should('be.visible').and('contain', 'Connexion')
    cy.get('[data-cy="nav-link-login"]').click()

    // La page de connexion affiche les champs et le bouton
    cy.url().should('include', '/login')
    cy.get('[data-cy="login-input-username"]').should('be.visible')                     // champ email
    cy.get('[data-cy="login-input-password"]').should('be.visible')                     // champ mot de passe
    cy.get('[data-cy="login-submit"]').should('be.visible').and('contain', 'Se connecter') // bouton Se connecter
  })



  // Résultat attendu à l'exécution : PASSANT
  it('CT-SMOKE-02 : Vérifier la présence des boutons d\'ajout au panier quand on est connecté', () => {
    // Se connecter
    cy.visit('/#/login')
    cy.get('[data-cy="login-input-username"]').type('test2@test.fr')
    cy.get('[data-cy="login-input-password"]').type('testtest')
    cy.get('[data-cy="login-submit"]').click()
    cy.get('[data-cy="nav-link-logout"]').should('be.visible')                          // on est connecté

    // Ouvrir la fiche d'un produit
    cy.get('[data-cy="nav-link-products"]').click()
    cy.get('[data-cy="product-link"]').first().click()
    cy.url().should('match', /\/products\/\d+$/)

    // Le champ quantité et le bouton « Ajouter au panier » sont présents
    cy.get('[data-cy="detail-product-quantity"]').should('be.visible')
    cy.get('[data-cy="detail-product-add"]').should('be.visible').and('contain', 'Ajouter au panier')
  })
})
