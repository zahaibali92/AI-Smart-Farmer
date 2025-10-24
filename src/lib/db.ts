import { JSONFilePreset } from 'lowdb/node';
import type { Low } from 'lowdb';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSchema } from '../types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.resolve(__dirname, '../../data');
const dbFile = path.resolve(dataDir, 'db.json');

async function ensureDataDir() {
  await fsPromises.mkdir(dataDir, { recursive: true });
}

import { promises as fsPromises } from 'node:fs';

let dbInstance: Low<DatabaseSchema> | null = null;

export const database = {
  get db(): Low<DatabaseSchema> {
    if (!dbInstance) {
      throw new Error('Database not initialized. Call database.init() before use.');
    }
    return dbInstance;
  },
  async init() {
    await ensureDataDir();
    dbInstance = await JSONFilePreset<DatabaseSchema>(dbFile, { users: [], links: [] });
  },
};
