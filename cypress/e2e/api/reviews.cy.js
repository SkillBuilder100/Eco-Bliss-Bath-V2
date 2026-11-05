describe('API - POST /reviews', () => {
  const apiUrl = Cypress.expose('apiUrl');

  beforeEach(() => {
    cy.fixture('reviews').as('reviews');
    cy.getToken().as('token');
  });

  it('ajoute un avis quand on est connecté', function () {
    cy.apiAuth('POST', '/reviews', this.token, this.reviews.valide).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.include(this.reviews.valide);
    });
  });

  it("refuse un avis quand on n'est pas connecté (401)", function () {
    cy.request({ method: 'POST', url: `${apiUrl}/reviews`, body: this.reviews.valide, failOnStatusCode: false })
      .its('status')
      .should('eq', 401);
  });
});
