const { Pool } = require('pg');

const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    connectionTimeoutMillis: 3000,
});

//handles errors on idle database connections
pool.on('error', (err) => {
    console.error('Database connection lost:', err.message);
});

async function createTable() {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS visits (
            id    INTEGER PRIMARY KEY,
            count BIGINT NOT NULL
        )
    `);
    //adds the first row only if it doesn't exist, so the count is not reset
    await pool.query(
        'INSERT INTO visits (id, count) VALUES (1, 0) ON CONFLICT (id) DO NOTHING'
    );
}

//tries again every 2 seconds until the database is available
async function initDb() {
    for (;;) {
        try {
            await createTable();
            console.log('Database is ready');
            return;
        } catch (err) {
            console.error('Database is not available, retrying in 2s:', err.message);
            await new Promise((resolve) => setTimeout(resolve, 2000));
        }
    }
}

async function addVisit() {
    const result = await pool.query(
        'UPDATE visits SET count = count + 1 WHERE id = 1 RETURNING count'
    );
    return result.rows[0].count;
}

//throws an error if the database or the counter is not available
async function checkDb() {
    const result = await pool.query('SELECT count FROM visits WHERE id = 1');
    if (result.rowCount === 0) {
        throw new Error('Visit counter is not initialized');
    }
}

module.exports = { initDb, addVisit, checkDb };
