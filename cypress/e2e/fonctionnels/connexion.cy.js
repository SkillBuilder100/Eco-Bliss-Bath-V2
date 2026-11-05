describe('Fonctionnel - Connexion', () => {
  beforeEach(() => {
    cy.fixture('users').as('users');
  });

  it('connecte un utilisateur valide et affiche le bouton panier', function () {
    const { email, password } = this.users.valide;
    cy.visit('/');
    cy.get('[data-cy="nav-link-login"]').click();
    cy.get('[data-cy="login-form"]').should('be.visible');
    cy.connexionUI(email, password);
    cy.get('[data-cy="nav-link-cart"]').should('be.visible');
    cy.get('[data-cy="nav-link-logout"]').should('be.visible');
    cy.get('[data-cy="nav-link-login"]').should('not.exist');
  });

  it('affiche une erreur avec des identifiants incorrects', function () {
    const { email, password } = this.users.inconnu;
    cy.connexionUI(email, password);
    cy.get('[data-cy="login-errors"]').should('be.visible').and('contain', 'Identifiants incorrects');
    cy.get('[data-cy="nav-link-cart"]').should('not.exist');
  });

  it('affiche une erreur quand les champs sont vides', () => {
    cy.connexionUI();
    cy.get('[data-cy="login-errors"]').should('be.visible').and('contain', 'Merci de remplir correctement tous les champs');
  });

  it("déconnecte l'utilisateur", function () {
    const { email, password } = this.users.valide;
    cy.connexionUI(email, password);
    cy.get('[data-cy="nav-link-logout"]').click();
    cy.get('[data-cy="nav-link-login"]').should('be.visible');
    cy.get('[data-cy="nav-link-cart"]').should('not.exist');
  });
});
