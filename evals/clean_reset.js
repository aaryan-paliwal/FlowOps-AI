const path = require('path');
require('../backend/node_modules/dotenv').config({ path: path.resolve(__dirname, '../.env') });
const postgres = require('../backend/node_modules/postgres');
const Redis = require('../backend/node_modules/ioredis');

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://flowops:flowops_secret@localhost:5432/flowops_db';
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

async function main() {
    console.log('[*] Connecting to PostgreSQL to clean all existing users and seeded data...');
    const sql = postgres(DATABASE_URL);

    const tables = ['users', 'apis', 'api_keys', 'request_logs', 'rate_limits', 'api_metrics', 'semantic_cache'];
    for (const t of tables) {
        try {
            await sql.unsafe(`TRUNCATE TABLE "${t}" CASCADE;`);
            console.log(`    [✓] Truncated table: ${t}`);
        } catch (err) {
            console.error(`    [!] Error truncating ${t}:`, err.message);
        }
    }

    console.log('[*] Verifying all row counts are zero:');
    for (const t of tables) {
        const [row] = await sql.unsafe(`SELECT count(*)::int as count FROM "${t}";`);
        console.log(`    Table ${t}: ${row.count} rows`);
        if (row.count !== 0) {
            console.error(`    [!] FAILED: Table ${t} is not empty!`);
            process.exit(1);
        }
    }
    await sql.end();

    console.log('[*] Flushing Redis cache...');
    const redis = new Redis(REDIS_URL);
    await redis.flushall();
    const dbsize = await redis.dbsize();
    console.log(`    [✓] Redis FLUSHALL complete (dbsize: ${dbsize})`);
    if (dbsize !== 0) {
        console.error('    [!] FAILED: Redis is not empty!');
        process.exit(1);
    }
    await redis.quit();

    console.log('\n[✓] Environment Sanitization Complete: ZERO seeded data remaining.');
}

main().catch(err => {
    console.error('[!] Fatal error in clean_reset:', err);
    process.exit(1);
});
