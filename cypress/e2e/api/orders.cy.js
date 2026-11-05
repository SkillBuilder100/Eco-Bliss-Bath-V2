describe('API - Panier (/orders)', () => {
  const apiUrl = Cypress.expose('apiUrl');

  beforeEach(() => {
    cy.fixture('products').as('products');
    cy.getToken().as('token');
    cy.viderPanier();
  });

  it('GET /orders sans être connecté renvoie une erreur 401', () => {
    // 401 = non authentifié (403 serait "authentifié mais sans les droits")
    cy.request({ url: `${apiUrl}/orders`, failOnStatusCode: false })
      .its('status')
      .should('eq', 401);
  });

  it('GET /orders connecté renvoie la liste des produits du panier', function () {
    const { id } = this.products.disponible;
    cy.apiAuth('PUT', '/orders/add', this.token, { product: id, quantity: 1 });
    cy.apiAuth('GET', '/orders', this.token).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body.orderLines).to.be.an('array').and.to.have.length(1);
      expect(response.body.orderLines[0].product.id).to.eq(id);
      expect(response.body.orderLines[0].quantity).to.eq(1);
    });
  });

  it('PUT /orders/add ajoute un produit disponible au panier', function () {
    const { id } = this.products.disponible;
    cy.apiAuth('PUT', '/orders/add', this.token, { product: id, quantity: 1 }).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body.orderLines.map((line) => line.product.id)).to.include(id);
    });
  });

  it('PUT /orders/add refuse un produit en rupture de stock', function () {
    const { id } = this.products.enRupture;
    cy.apiAuth('PUT', '/orders/add', this.token, { product: id, quantity: 1 }).then((response) => {
      expect(response.status).to.be.within(400, 499);
    });
  });

  // Anomalie relevée par Marie : l'ajout au panier devrait être un POST, l'API n'accepte que PUT
  it('POST /orders/add ajoute un produit au panier', function () {
    const { id } = this.products.disponible;
    cy.apiAuth('POST', '/orders/add', this.token, { product: id, quantity: 1 })
      .its('status')
      .should('eq', 200);
  });
});
