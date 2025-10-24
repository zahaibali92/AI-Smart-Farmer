export async function recommendImprovements(link) {
    const recs = [];
    try {
        const url = new URL(link.url);
        if (!/^(https):/.test(url.protocol)) {
            recs.push({
                title: 'Use HTTPS',
                details: 'Switch to HTTPS to improve trust and indexing likelihood.',
            });
        }
        if (url.searchParams.toString().length > 0) {
            recs.push({
                title: 'Avoid long query strings',
                details: 'Simplify URL parameters; excessive params can delay indexing.',
            });
        }
        const hostnameParts = url.hostname.split('.');
        if (hostnameParts.length < 2) {
            recs.push({
                title: 'Ensure valid domain',
                details: 'The domain seems unusual; verify the backlink domain is correct.',
            });
        }
        recs.push({
            title: 'Add contextual anchor text',
            details: 'Ensure the linking page contains relevant anchor text and surrounding content.',
        });
        recs.push({
            title: 'Ensure crawlability',
            details: 'Confirm robots.txt and meta robots allow crawling of the linked page.',
        });
    }
    catch {
        recs.push({
            title: 'Invalid URL',
            details: 'The provided URL could not be parsed; fix the URL format.',
        });
    }
    return recs;
}
