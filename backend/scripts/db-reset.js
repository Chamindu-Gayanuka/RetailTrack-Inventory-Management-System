'use strict';

// Reset the local Supabase database without running database/seed.sql, or generate a
// destructive schema-reset SQL file for a cloud Supabase project when Docker is unavailable.
const fs = require('node:fs');
const path = require('node:path');
const {spawnSync} = require('node:child_process');

const backendRoot = path.resolve(__dirname, '..');
const schemaPath = path.join(backendRoot, 'database', 'schema.sql');
const outputPath = path.join(backendRoot, 'database', 'reset-schema.sql');

const resetSql = `-- DESTRUCTIVE: removes every object and row in the public schema, then recreates RetailTrack tables/functions.
-- Run only against the intended development Supabase project.
begin;
drop schema if exists public cascade;
create schema public;
grant usage on schema public to postgres, anon, authenticated, service_role;

${fs.readFileSync(schemaPath, 'utf8')}
commit;
`;

if (process.argv.includes('--sql')) {
    fs.writeFileSync(outputPath, resetSql, {mode: 0o600});
    console.log(`Generated ${outputPath}`);
    console.log('Open this file in Supabase SQL Editor and run it. It creates the schema without demo seed data.');
    process.exit(0);
}

const reset = spawnSync('npx', ['--yes', 'supabase@latest', 'db', 'reset', '--no-seed'], {
    cwd: backendRoot,
    stdio: 'inherit',
    shell: process.platform === 'win32',
});
if (reset.error) {
    console.error(`Could not start Supabase CLI: ${reset.error.message}`);
    process.exit(1);
}
process.exit(reset.status || 0);