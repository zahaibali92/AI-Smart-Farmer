import { JSONFilePreset } from 'lowdb/node';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.resolve(__dirname, '../../data');
const dbFile = path.resolve(dataDir, 'db.json');
async function ensureDataDir() {
    await fsPromises.mkdir(dataDir, { recursive: true });
}
import { promises as fsPromises } from 'node:fs';
let dbInstance = null;
export const database = {
    get db() {
        if (!dbInstance) {
            throw new Error('Database not initialized. Call database.init() before use.');
        }
        return dbInstance;
    },
    async init() {
        await ensureDataDir();
        dbInstance = await JSONFilePreset(dbFile, { users: [], links: [] });
    },
};
