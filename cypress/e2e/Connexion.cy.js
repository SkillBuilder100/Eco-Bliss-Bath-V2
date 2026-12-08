/*
 * Fichier : Connexion.cy.js
 * Test fonctionnel : connexion (front uniquement : ce qu'un utilisateur voit à l'écran)
 *
 * CT-FONC-01 : l'utilisateur se connecte et voit le bouton panier
 *   1. Cliquer sur « Connexion » dans le menu
 *   2. Le formulaire s'affiche : saisir l'email et le mot de passe, puis valider
 *   3. On revient sur l'accueil, les liens « Mon panier » et « Déconnexion » sont visibles,
 *      le lien « Connexion » a disparu
 *
 * Résultat attendu à l'exécution (1 passant, 0 non passant) :
 *  - CT-FONC-01 : PASSANT
 *
 * Compte de test : test2@test.fr / testtest
 * Préconditions : Docker lancé (API sur http://localhost:8081), front lancé (http://localhost:4200)
 */


    // Résultat attendu à l'exécution : PASSANT
describe('CT-FONC-01 : connexion - l\'utilisateur se connecte et voit le bouton panier', () => {

    // ---------- Préconditions communes : ouvrir la page de connexion ----------

    beforeEach(() => {
        cy.visit('/')
        cy.get('[data-cy="nav-link-login"]').should('be.visible').click()          // clic sur le bouton de connexion
        cy.url().should('include', '/login')
    })

    // ---------- Fonctions utilitaires ----------

    // Remplit le formulaire et valide la connexion
    const seConnecter = () => {
        cy.get('[data-cy="login-input-username"]').type('test2@test.fr')
        cy.get('[data-cy="login-input-password"]').type('testtest')
        cy.get('[data-cy="login-submit"]').click()
    }

    // ---------- Tests ----------

    it('CT-FONC-01a : la page de connexion affiche le formulaire, ses champs et le bouton', () => {
        cy.contains('h1', 'Se connecter').should('be.visible')
        cy.get('[data-cy="login-form"]').should('be.visible')
        cy.get('[data-cy="login-input-username"]').should('be.visible')
        cy.get('[data-cy="login-input-password"]').should('be.visible')
        cy.get('[data-cy="login-submit"]').should('be.visible')
    })

    it('CT-FONC-01b : après connexion, l\'utilisateur revient sur l\'accueil', () => {
        seConnecter()
        cy.url().should('eq', `${Cypress.config('baseUrl')}/#/`)
    })

    it('CT-FONC-01c : une fois connecté, les boutons « Mon panier » et « Déconnexion » sont visibles', () => {
        seConnecter()
        cy.get('[data-cy="nav-link-cart"]').should('be.visible').and('contain', 'Mon panier')
        cy.get('[data-cy="nav-link-logout"]').should('be.visible').and('contain', 'Déconnexion')
    })

    it('CT-FONC-01d : une fois connecté, le lien « Connexion » a disparu', () => {
        seConnecter()
        cy.get('[data-cy="nav-link-logout"]').should('be.visible')                 // on attend la fin de la connexion
        cy.get('[data-cy="nav-link-login"]').should('not.exist')
    })
})


