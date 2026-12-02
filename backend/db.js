import pg from 'pg';

const { Pool } = pg;

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('Aucune base de données renseignée.');
}

export const pool = new Pool({
  connectionString,
  connectionTimeoutMillis: 10_000,
});

pool.on('error', (err) => {
  console.error('[db] Erreur inattendue :', err.message);
});

export async function testerConnexion() {
  const { rows } = await pool.query('SELECT version() AS version');
  return rows[0].version;
}
