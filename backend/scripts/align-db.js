import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import pg from 'pg';

const cheminSql = new URL('../prisma/sql/align-existing-db.sql', import.meta.url);
const sql = await readFile(cheminSql, 'utf8');

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error('Aucune base de données renseignée (DATABASE_URL).');
  process.exit(1);
}

const url = new URL(connectionString);
const schema =
  url.searchParams.get('schema') ||
  process.env.PRISMA_SCHEMA ||
  decodeURIComponent(url.username);

if (!schema || schema === 'public') {
  console.error(
    'Schéma invalide : les tables doivent être dans le schéma uapvXXXXXX'
  );
  process.exit(1);
}

const client = new pg.Client({
  connectionString,
});

try {
  await client.connect();
  await client.query(`SET search_path TO ${client.escapeIdentifier(schema)}`);
  await client.query(sql);
  console.log(`Base de données alignée sur db.sql (schéma ${schema}).`);
} catch (err) {
  await client.query('ROLLBACK').catch(() => {});
  console.error("Impossible d'aligner la base :", err.message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
