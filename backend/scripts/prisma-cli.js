import 'dotenv/config';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const racineBackend = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error('Aucune base de données renseignée (DATABASE_URL).');
  process.exit(1);
}

const url = new URL(connectionString);

if (!url.searchParams.has('schema')) {
  const schema = process.env.PRISMA_SCHEMA || decodeURIComponent(url.username);
  url.searchParams.set('schema', schema);
}

const schemaCible = url.searchParams.get('schema');

if (!schemaCible || schemaCible == 'public') {
  console.error(
    'Schéma Prisma invalide : les tables doivent être dans le schéma uapv2503772, jamais dans public.'
  );
  process.exit(1);
}

const binaire = path.join(
  racineBackend,
  'node_modules',
  '.bin',
  process.platform == 'win32' ? 'prisma.cmd' : 'prisma'
);

const processus = spawn(binaire, process.argv.slice(2), {
  stdio: 'inherit',
  env: {
    ...process.env,
    DATABASE_URL: url.toString(),
  },
});

processus.on('error', (err) => {
  console.error('Impossible de lancer Prisma CLI :', err.message);
  process.exit(1);
});

processus.on('exit', (code) => {
  process.exit(code ?? 1);
});
