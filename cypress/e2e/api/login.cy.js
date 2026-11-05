describe('API - POST /login', () => {
  const apiUrl = Cypress.expose('apiUrl');

  beforeEach(() => {
    cy.fixture('users').as('users');
  });

  it('refuse un utilisateur inconnu (401)', function () {
    const { email, password } = this.users.inconnu;
    cy.request({
      method: 'POST',
      url: `${apiUrl}/login`,
      body: { username: email, password },
      failOnStatusCode: false,
    }).its('status').should('eq', 401);
  });

  it('connecte un utilisateur connu (200) et renvoie un token', function () {
    const { email, password } = this.users.valide;
    cy.request('POST', `${apiUrl}/login`, { username: email, password }).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.have.property('token').and.to.be.a('string').and.not.be.empty;
    });
  });
});
