describe('API - GET /products/{id}', () => {
  const apiUrl = Cypress.expose('apiUrl');

  beforeEach(() => {
    cy.fixture('products').as('products');
  });

  it("renvoie la fiche du produit demandé", function () {
    const { id, name, price } = this.products.disponible;
    cy.request(`${apiUrl}/products/${id}`).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.include({ id, name, price });
      expect(response.body).to.include.keys(
        'id', 'name', 'availableStock', 'skin', 'aromas', 'ingredients',
        'description', 'price', 'picture', 'varieties'
      );
    });
  });

  it("renvoie 404 pour un produit inexistant", function () {
    cy.request({ url: `${apiUrl}/products/${this.products.inexistant.id}`, failOnStatusCode: false })
      .its('status')
      .should('eq', 404);
  });

  it("aucun produit n'a un stock négatif", () => {
    cy.request(`${apiUrl}/products`).then(({ body }) => {
      body.forEach((product) => {
        expect(product.availableStock, `stock de "${product.name}"`).to.be.at.least(0);
      });
    });
  });
});
