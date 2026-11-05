describe('Smoke tests', () => {
  beforeEach(() => {
    cy.fixture('products').as('products');
  });

  it('affiche les champs et le bouton de connexion', () => {
    cy.visit('/#/login');
    cy.get('[data-cy="login-form"]').should('be.visible');
    cy.get('[data-cy="login-input-username"]').should('be.visible').and('have.attr', 'type', 'text');
    cy.get('[data-cy="login-input-password"]').should('be.visible').and('have.attr', 'type', 'password');
    cy.get('[data-cy="login-submit"]').should('be.visible').and('not.be.disabled');
  });

  it('affiche le lien de connexion dans le menu quand on est déconnecté', () => {
    cy.visit('/');
    cy.get('[data-cy="nav-link-login"]').should('be.visible');
    cy.get('[data-cy="nav-link-cart"]').should('not.exist');
  });

  it("affiche le bouton d'ajout au panier et le stock quand on est connecté", function () {
    cy.visiterProduit(this.products.disponible);
    cy.get('[data-cy="nav-link-cart"]').should('be.visible');
    cy.get('[data-cy="detail-product-quantity"]').should('be.visible');
    cy.get('[data-cy="detail-product-add"]').should('be.visible').and('contain', 'Ajouter au panier');
    cy.get('[data-cy="detail-product-stock"]').should('be.visible');
  });
});
