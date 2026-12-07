'use strict';

const app = require('../src/app');
const bootstrapAdmin = require('../src/services/bootstrapAdmin');

let bootstrapPromise;

module.exports = async function handler(req, res) {
    // Health checks should not wait for first-instance administrator bootstrap.
    const path = req.url?.split('?')[0] || '';
    if (path !== '/api' && path !== '/api/health' && path !== '/api/health/db') {
        // Run the safe, idempotent bootstrap once per serverless instance.
        bootstrapPromise ||= bootstrapAdmin();
        await bootstrapPromise;
    }
    return app(req, res);
};