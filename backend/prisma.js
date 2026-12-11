import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('Aucune base de données renseignée.');
}

function construireUrlPrisma() {
  const url = new URL(connectionString);
  if (!url.searchParams.has('schema')) {
    const schema = process.env.PRISMA_SCHEMA || decodeURIComponent(url.username);
    url.searchParams.set('schema', schema);
  }
  const schema = url.searchParams.get('schema');
  if (!schema || schema == 'public') {
    throw new Error(
      'Schéma Prisma invalide : les tables doivent être dans le schéma uapvXXXXXX'
    );
  }
  return url.toString();
}

export const prisma = new PrismaClient({
  datasources: {
    db: {
      url: construireUrlPrisma(),
    },
  },
});

export async function testerConnexion() {
  const [info] = await prisma.$queryRaw`SELECT version() AS version`;
  return info.version;
}

export async function fermerConnexion() {
  await prisma.$disconnect();
}
