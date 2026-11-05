const { defineConfig } = require('cypress');

module.exports = defineConfig({
  projectId: '7yzox2',
  reporter: 'cypress-mochawesome-reporter',
  reporterOptions: {
    reportDir: 'cypress/reports',
    reportPageTitle: 'Eco Bliss Bath - Rapport de tests',
    charts: true,
    embeddedScreenshots: true,
    inlineAssets: true,
  },
  e2e: {
    baseUrl: 'http://localhost:4200',
    viewportWidth: 1280,
    viewportHeight: 800,
    video: false,
    expose: {
      apiUrl: 'http://localhost:8081',
    },
    setupNodeEvents(on) {
      require('cypress-mochawesome-reporter/plugin')(on);
    },
  },
});
