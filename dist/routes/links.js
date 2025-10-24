import { Router } from 'express';
import multer from 'multer';
import { parse } from 'csv-parse';
import { Readable } from 'node:stream';
import { v4 as uuidv4 } from 'uuid';
import { authMiddleware } from '../lib/auth.js';
import { database } from '../lib/db.js';
import { recommendImprovements } from '../services/recommendations.js';
const upload = multer({ storage: multer.memoryStorage() });
export const linksRouter = Router();
function isValidUrl(url) {
    try {
        const u = new URL(url);
        return !!u.protocol && !!u.host;
    }
    catch {
        return false;
    }
}
linksRouter.use(authMiddleware);
linksRouter.post('/', async (req, res) => {
    const { url, notes } = req.body || {};
    if (!url || !isValidUrl(url))
        return res.status(400).json({ error: 'Valid url required' });
    const userId = req.userId;
    const duplicate = database.db.data.links.find((l) => l.userId === userId && l.url === url);
    if (duplicate)
        return res.status(409).json({ error: 'Duplicate URL' });
    const now = new Date().toISOString();
    const link = {
        id: uuidv4(),
        userId,
        url,
        notes,
        status: 'pending',
        createdAt: now,
        updatedAt: now,
        attempts: 0,
    };
    database.db.data.links.push(link);
    await database.db.write();
    res.status(201).json({ link });
});
linksRouter.post('/bulk', upload.single('file'), async (req, res) => {
    const userId = req.userId;
    const file = req.file;
    const text = req.body?.text;
    const urls = [];
    if (file) {
        const content = file.buffer.toString('utf8');
        const readable = Readable.from(content);
        await new Promise((resolve, reject) => {
            readable
                .pipe(parse({ columns: false, relax_column_count: true, trim: true }))
                .on('data', (row) => {
                for (const cell of row) {
                    if (isValidUrl(cell))
                        urls.push(cell);
                }
            })
                .on('end', () => resolve())
                .on('error', (err) => reject(err));
        });
    }
    if (text) {
        for (const line of text.split(/\r?\n/)) {
            const trimmed = line.trim();
            if (isValidUrl(trimmed))
                urls.push(trimmed);
        }
    }
    const uniqueNew = Array.from(new Set(urls));
    const existingSet = new Set(database.db.data.links.filter((l) => l.userId === userId).map((l) => l.url));
    const toInsert = uniqueNew.filter(u => !existingSet.has(u));
    const now = new Date().toISOString();
    const inserted = [];
    for (const url of toInsert) {
        const link = {
            id: uuidv4(),
            userId,
            url,
            status: 'pending',
            createdAt: now,
            updatedAt: now,
            attempts: 0,
        };
        database.db.data.links.push(link);
        inserted.push(link);
    }
    await database.db.write();
    res.json({ insertedCount: inserted.length, inserted });
});
linksRouter.get('/', async (req, res) => {
    const userId = req.userId;
    const links = database.db.data.links
        .filter((l) => l.userId === userId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    res.json({ links });
});
linksRouter.get('/:id', async (req, res) => {
    const userId = req.userId;
    const link = database.db.data.links.find((l) => l.userId === userId && l.id === req.params.id);
    if (!link)
        return res.status(404).json({ error: 'Not found' });
    res.json({ link });
});
linksRouter.get('/:id/recommendations', async (req, res) => {
    const userId = req.userId;
    const link = database.db.data.links.find((l) => l.userId === userId && l.id === req.params.id);
    if (!link)
        return res.status(404).json({ error: 'Not found' });
    const recs = await recommendImprovements(link);
    res.json({ recommendations: recs });
});
