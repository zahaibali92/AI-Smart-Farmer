import cron from 'node-cron';
import { processPendingSubmissions, refreshStatuses } from '../services/indexing.js';
export function scheduleJobs() {
    const schedule = process.env.CRON_SCHEDULE_STATUS_CHECK || '*/15 * * * *';
    // Kick off once on startup
    void processPendingSubmissions().catch(err => console.error('processPendingSubmissions error', err));
    void refreshStatuses().catch(err => console.error('refreshStatuses error', err));
    // Periodic processing
    cron.schedule(schedule, async () => {
        try {
            await processPendingSubmissions();
            await refreshStatuses();
        }
        catch (err) {
            console.error('Cron job error', err);
        }
    });
}
