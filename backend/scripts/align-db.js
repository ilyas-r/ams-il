import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { prisma } from '../prisma.js';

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

if (!schema || schema === 'public' || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(schema)) {
  console.error(
    'Schéma invalide : les tables doivent être dans le schéma utilisateur, jamais dans public.'
  );
  process.exit(1);
}

// Prisma gère la transaction : on retire les BEGIN/COMMIT du fichier SQL pour
// garantir un rollback complet en cas d'erreur.
const instructions = sql
  .split(';')
  .map((instruction) => instruction.replace(/^\s*--.*$/gm, '').trim())
  .filter(Boolean)
  .filter((instruction) => !/^(BEGIN|COMMIT)$/i.test(instruction));

try {
  await prisma.$transaction(async (tx) => {
    await tx.$executeRawUnsafe(`SET LOCAL search_path TO "${schema}"`);

    for (const instruction of instructions) {
      await tx.$executeRawUnsafe(instruction);
    }
  });

  console.log(`Base de données alignée sur db.sql (schéma ${schema}).`);
} catch (err) {
  console.error("Impossible d'aligner la base :", err.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
