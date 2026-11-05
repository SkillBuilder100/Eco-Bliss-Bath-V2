const apiUrl = () => Cypress.expose('apiUrl');

// Connexion via l'API : renvoie le token JWT de l'utilisateur
Cypress.Commands.add('getToken', (user) => {
  const fixture = user ? cy.wrap(user) : cy.fixture('users').its('valide');
  return fixture.then(({ email, password }) =>
    cy
      .request('POST', `${apiUrl()}/login`, { username: email, password })
      .its('body.token')
  );
});

// Requête API authentifiée (token passé dans l'en-tête Authorization)
Cypress.Commands.add('apiAuth', (method, path, token, body) => {
  return cy.request({
    method,
    url: `${apiUrl()}${path}`,
    headers: { Authorization: `Bearer ${token}` },
    body,
    failOnStatusCode: false,
  });
});

// Ouvre une page du site en étant déjà connecté (token injecté dans le localStorage)
Cypress.Commands.add('visiterConnecte', (path = '/') => {
  cy.getToken().then((token) => {
    cy.visit(`/#${path}`, {
      onBeforeLoad(win) {
        win.localStorage.setItem('user', token);
      },
    });
  });
});

// Ouvre la fiche d'un produit (connecté) et attend qu'elle soit chargée avant toute action :
// sans cela, un clic sur "Ajouter au panier" avant la réponse de l'API ne fait rien
Cypress.Commands.add('visiterProduit', (product) => {
  cy.intercept('GET', `**/products/${product.id}`).as('ficheProduit');
  cy.visiterConnecte(`/products/${product.id}`);
  cy.wait('@ficheProduit').its('response.statusCode').should('eq', 200);
  cy.get('[data-cy="detail-product-name"]').should('have.text', product.name);
});

// Connexion via le formulaire du site
Cypress.Commands.add('connexionUI', (email, password) => {
  cy.visit('/#/login');
  if (email) cy.get('[data-cy="login-input-username"]').type(email);
  if (password) cy.get('[data-cy="login-input-password"]').type(password);
  cy.get('[data-cy="login-submit"]').click();
});

// Vide le panier de l'utilisateur pour que chaque test parte d'un état connu
Cypress.Commands.add('viderPanier', () => {
  cy.getToken().then((token) => {
    cy.apiAuth('GET', '/orders', token).then(({ body }) => {
      (body.orderLines || []).forEach((line) => {
        cy.apiAuth('DELETE', `/orders/${line.id}/delete`, token);
      });
    });
  });
});

// Lit le stock affiché sur la fiche produit ("23 en stock" -> 23)
Cypress.Commands.add('lireStock', () => {
  return cy
    .get('[data-cy="detail-product-stock"]')
    .invoke('text')
    .should('match', /-?\d+ en stock/)
    .then((text) => parseInt(text, 10));
});
