'use strict';

const app = require('../src/app');
const bootstrapAdmin = require('../src/services/bootstrapAdmin');

let bootstrapPromise;

module.exports = async function handler(req, res) {
    // Run the safe, idempotent bootstrap once per serverless instance.
    bootstrapPromise ||= bootstrapAdmin();
    await bootstrapPromise;
    return app(req, res);
};