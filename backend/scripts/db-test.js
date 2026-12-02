import 'dotenv/config';
import { pool } from '../db.js';

try {
  const { rows } = await pool.query(
    `SELECT current_database() AS base,
            current_user AS utilisateur,
            current_schema() AS schema,
            inet_server_addr() AS serveur,
            version() AS version`
  );

  const info = rows[0];
  console.log('Connexion PostgreSQL OK');
  console.log(`  base        : ${info.base}`);
  console.log(`  utilisateur : ${info.utilisateur}`);
  console.log(`  schéma      : ${info.schema}`);
  console.log(`  serveur     : ${info.serveur}`);
  console.log(`  version     : ${info.version.split(' ').slice(0, 2).join(' ')}`);
} catch (err) {
  console.error('Connexion PostgreSQL impossible :', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
