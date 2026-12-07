'use strict';

/**
 * Reset the local Supabase database and configure the demo administrator from backend/.env.
 *
 * Supabase seed SQL cannot read a Node .env file directly. This script creates a temporary seed
 * file that appends a safe SQL update, points the local CLI at it for the reset, and restores the
 * tracked config immediately afterwards. Nothing is sent to the cloud Supabase project.
 */
const fs = require('node:fs');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

const backendRoot = path.resolve(__dirname, '..');
const seedPath = path.join(backendRoot, 'database', 'seed.sql');
const configPath = path.join(backendRoot, 'supabase', 'config.toml');
const generatedSeedPath = path.join(backendRoot, 'database', '.seed.generated.sql');
const cloudSeedPath = path.join(backendRoot, 'database', 'seed.generated.sql');
dotenv.config({path: path.join(backendRoot, '.env')});

const required = ['ADMIN_NAME', 'ADMIN_EMAIL', 'ADMIN_PASSWORD'];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
    console.error(`Missing ${missing.join(', ')} in backend/.env.`);
    process.exit(1);
}
if (process.env.ADMIN_PASSWORD.length < 8) {
    console.error('ADMIN_PASSWORD must be at least 8 characters.');
    process.exit(1);
}

const sqlString = (value) => `'${String(value).replaceAll("'", "''")}'`;
const generatedSeed = async () => {
    const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
    const demoHash = '$2a$10$vx6htugaV4KRG2ucXc8iHOo/Ch4FRfM7aa6Tpc79j9ecPo9U6APsu';
    const demoUsersSql = `-- Demo users are inserted before the business-data blocks.\ninsert into users (full_name, email, password_hash, role, email_verified, is_active, must_change_password)\nvalues\n  ('Chamindu Gayanuka', 'chamindu@local.dev', ${sqlString(demoHash)}, 'ADMIN', true, true, false),\n  ('Chathuranga Sampath', 'chathuranga@local.dev', ${sqlString(demoHash)}, 'INVENTORY_STAFF', true, true, false),\n  ('Dilwan Thennakon', 'dilwan@local.dev', ${sqlString(demoHash)}, 'CASHIER', true, true, false),\n  ('Sandun Madushan', 'sandun@local.dev', ${sqlString(demoHash)}, 'CASHIER', true, true, false)\non conflict (email) do update set full_name = excluded.full_name,\n                              password_hash = excluded.password_hash,\n                              role = excluded.role,\n                              email_verified = true,\n                              is_active = true,\n                              must_change_password = false;\n\n`;
    const adminEmail = process.env.ADMIN_EMAIL.toLowerCase();
    const adminSql = `-- Applied by scripts/db-seed.js from backend/.env.\ninsert into users (full_name, email, password_hash, role, email_verified, is_active)\nvalues (${sqlString(process.env.ADMIN_NAME)}, ${sqlString(adminEmail)}, ${sqlString(passwordHash)}, 'ADMIN', true, true)\non conflict (email) do update set full_name = excluded.full_name,\n                              password_hash = excluded.password_hash,\n                              role = 'ADMIN',\n                              email_verified = true,\n                              is_active = true;\n\n`;
    return `${demoUsersSql}${fs.readFileSync(seedPath, 'utf8')}\n\n${adminSql}`;
};

async function main() {
    if (process.argv.includes('--sql') || process.env.SEED_MODE === 'sql') {
        fs.writeFileSync(cloudSeedPath, await generatedSeed(), {mode: 0o600});
        console.log(`Generated ${cloudSeedPath}`);
        console.log('Open this file in the Supabase SQL Editor and run it after applying the migration/schema.');
        console.log('No Docker or local Supabase stack is required for this mode.');
        return;
    }

    const originalConfig = fs.readFileSync(configPath, 'utf8');
    if (!originalConfig.includes('sql_paths = ["../database/seed.sql"]')) {
        throw new Error('Could not find the configured seed path in supabase/config.toml.');
    }

    fs.writeFileSync(generatedSeedPath, await generatedSeed(), {mode: 0o600});
    const generatedConfig = originalConfig.replace(
        'sql_paths = ["../database/seed.sql"]',
        'sql_paths = ["../database/.seed.generated.sql"]',
    );
    fs.writeFileSync(configPath, generatedConfig);

    try {
        console.log('Resetting the local Supabase database and applying the .env administrator...');
        // Windows resolves npm executables through the shell. Using npx.cmd with shell:false can
        // produce EINVAL on some PowerShell/npm combinations, so let the platform resolve npx.
        const reset = spawnSync('npx', ['--yes', 'supabase@latest', 'db', 'reset'], {
            cwd: backendRoot,
            stdio: 'inherit',
            shell: process.platform === 'win32',
        });
        if (reset.error) throw reset.error;
        if (reset.status !== 0) {
            console.error('\nSupabase could not inspect the local stack. Make sure Docker Desktop is running and the local stack is started with:');
            console.error('  npx --yes supabase@latest start');
            console.error('Then run npm run db:seed again.');
            process.exitCode = reset.status || 1;
        } else {
            console.log(`Demo administrator configured from .env: ${process.env.ADMIN_NAME} <${process.env.ADMIN_EMAIL.toLowerCase()}>`);
        }
    } finally {
        fs.writeFileSync(configPath, originalConfig);
        fs.rmSync(generatedSeedPath, {force: true});
    }
}

main().catch((error) => {
    console.error(`Demo seed failed: ${error.message}`);
    try {
        fs.writeFileSync(configPath, fs.readFileSync(configPath, 'utf8').replace('sql_paths = ["../database/.seed.generated.sql"]', 'sql_paths = ["../database/seed.sql"]'));
    } catch {
    }
    try {
        fs.rmSync(generatedSeedPath, {force: true});
    } catch {
    }
    process.exit(1);
});