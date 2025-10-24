import axios from 'axios';
import pLimit from 'p-limit';
import { database } from '../lib/db.js';
import { Backlink } from '../types.js';

const limit = pLimit(Number(process.env.MAX_CONCURRENT_REQUESTS || 5));

export async function submitToIndexingServices(link: Backlink): Promise<'submitted' | 'failed'> {
  // Placeholder: simulate submission with a delay
  try {
    await new Promise(r => setTimeout(r, 200));
    return 'submitted';
  } catch {
    return 'failed';
  }
}

export async function checkIndexingStatus(link: Backlink): Promise<'indexed' | 'unknown' | 'failed'> {
  // Placeholder: simulate search status checking
  try {
    await new Promise(r => setTimeout(r, 100));
    return 'unknown';
  } catch {
    return 'failed';
  }
}

export async function processPendingSubmissions() {
  const pending = database.db.data.links.filter((l: Backlink) => l.status === 'pending');
  await Promise.all(
    pending.map((link: Backlink) => limit(async () => {
      const result = await submitToIndexingServices(link);
      link.status = result;
      link.attempts += 1;
      link.updatedAt = new Date().toISOString();
    }))
  );
  await database.db.write();
}

export async function refreshStatuses() {
  const toCheck = database.db.data.links.filter((l: Backlink) => ['submitted', 'unknown'].includes(l.status));
  await Promise.all(
    toCheck.map((link: Backlink) => limit(async () => {
      const result = await checkIndexingStatus(link);
      link.status = result;
      link.lastCheckedAt = new Date().toISOString();
      link.updatedAt = new Date().toISOString();
    }))
  );
  await database.db.write();
}
