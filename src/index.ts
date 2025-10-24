import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { database } from './lib/db.js';
import { authRouter } from './routes/auth.js';
import { linksRouter } from './routes/links.js';
import { scheduleJobs } from './scheduler/jobs.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

app.get('/health', (_req, res) => {
  res.json({ ok: true, uptime: process.uptime() });
});

app.use('/api/auth', authRouter);
app.use('/api/links', linksRouter);

const port = Number(process.env.PORT || 4000);

await database.init();

scheduleJobs();

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
