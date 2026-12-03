const { defineConfig } = require("cypress");

module.exports = defineConfig({
  expose: {
    apiUrl: "http://localhost:8081",
  },
  e2e: {
    baseUrl: "http://localhost:4200",
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
  },
});
