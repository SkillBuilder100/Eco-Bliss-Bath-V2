describe("Faille XSS dans l'espace commentaire", () => {
  beforeEach(() => {
    cy.fixture('reviews').as('reviews');
  });

  it("n'exécute pas un script posté via l'API", function () {
    cy.getToken().then((token) => {
      cy.apiAuth('POST', '/reviews', token, this.reviews.xss);
    });
    cy.visit('/#/reviews', {
      onBeforeLoad(win) {
        cy.stub(win, 'alert').as('alert');
      },
    });
    cy.get('[data-cy="review-detail"]').should('have.length.greaterThan', 0);
    cy.window().its('xssExecute').should('be.undefined');
    cy.get('@alert').should('not.have.been.called');
  });

  it("n'exécute pas un script posté via le formulaire", function () {
    const { title, comment } = this.reviews.xss;
    cy.visiterConnecte('/reviews');
    cy.get('[data-cy="review-input-rating-images"] img').eq(2).click();
    cy.get('[data-cy="review-input-title"]').type(title);
    cy.get('[data-cy="review-input-comment"]').type(comment, { parseSpecialCharSequences: false });
    cy.intercept('POST', '**/reviews').as('postReview');
    cy.get('[data-cy="review-submit"]').click();
    cy.wait('@postReview');
    cy.window().its('xssExecute').should('be.undefined');
    cy.get('[data-cy="review-comment"] script').should('not.exist');
  });

  it("le serveur ne stocke pas de balise <script> brute dans les avis", function () {
    cy.getToken().then((token) => {
      cy.apiAuth('POST', '/reviews', token, this.reviews.xss).then(({ body }) => {
        expect(body.comment).not.to.contain('<script>');
      });
    });
  });
});
