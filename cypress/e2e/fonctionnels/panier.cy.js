describe('Fonctionnel - Panier', () => {
  beforeEach(() => {
    cy.fixture('products').as('products');
    cy.viderPanier();
    cy.intercept('PUT', '**/orders/add').as('ajoutPanier');
  });

  it('ajoute un produit au panier et diminue le stock', function () {
    const { id, name } = this.products.disponible;
    cy.visiterProduit(this.products.disponible);
    cy.lireStock().then((stockAvant) => {
      expect(stockAvant, 'le produit doit être en stock').to.be.greaterThan(1);

      cy.get('[data-cy="detail-product-quantity"]').clear().type('1');
      cy.get('[data-cy="detail-product-add"]').click();
      cy.wait('@ajoutPanier').its('response.statusCode').should('eq', 200);

      // Le produit est dans le panier (front)
      cy.url().should('include', '/cart');
      cy.get('[data-cy="cart-line"]').should('have.length', 1);
      cy.get('[data-cy="cart-line-name"]').should('contain', name);
      cy.get('[data-cy="cart-line-quantity"]').should('have.value', '1');

      // Le produit est dans le panier (API)
      cy.getToken().then((token) => {
        cy.apiAuth('GET', '/orders', token).then(({ body }) => {
          expect(body.orderLines).to.have.length(1);
          expect(body.orderLines[0].product.id).to.eq(id);
        });
      });

      // Le stock a diminué de la quantité ajoutée
      cy.visit(`/#/products/${id}`);
      cy.lireStock().should('eq', stockAvant - 1);
    });
  });

  it('refuse une quantité négative', function () {
    cy.visiterProduit(this.products.disponible);
    cy.get('[data-cy="detail-product-quantity"]').clear().type('-1');
    cy.get('[data-cy="detail-product-add"]').click();
    cy.url().should('include', `/products/${this.products.disponible.id}`);
    cy.get('@ajoutPanier.all').should('have.length', 0);
  });

  it('refuse une quantité supérieure à 20', function () {
    cy.visiterProduit(this.products.disponible);
    cy.get('[data-cy="detail-product-quantity"]').clear().type('21');
    cy.get('[data-cy="detail-product-add"]').click();
    cy.url().should('include', `/products/${this.products.disponible.id}`);
    cy.get('@ajoutPanier.all').should('have.length', 0);
  });

  it("n'ajoute pas un produit en rupture de stock", function () {
    cy.visiterProduit(this.products.enRupture);
    cy.get('[data-cy="detail-product-add"]').click();
    cy.getToken().then((token) => {
      cy.apiAuth('GET', '/orders', token).its('body.orderLines').should('have.length', 0);
    });
  });
});
