const teacherOrigin = 'https://musicaldrewby.github.io';
const siteOrigin = 'https://grizzly-movie-night.musicaldrewby.chatgpt.site';

export function createPlayCountApi(db: D1Database, trackIds: Set<string>) {
  return async function handle(request: Request): Promise<Response> {
    const origin = request.headers.get('Origin');
    const allowed = !origin || [teacherOrigin, siteOrigin, new URL(request.url).origin].includes(origin);
    const headers: Record<string, string> = {
      'Cache-Control': 'no-store', 'Vary': 'Origin',
      ...(allowed && origin ? { 'Access-Control-Allow-Origin': origin } : {}),
    };
    const json = (data: unknown, status = 200) => Response.json(data, { status, headers });
    if (!allowed) return json({ error: 'Origin not allowed' }, 403);
    if (request.method === 'OPTIONS') return new Response(null, {
      status: 204, headers: { ...headers, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' },
    });
    if (!['GET', 'POST'].includes(request.method)) return json({ error: 'Method not allowed' }, 405);
    try {
      if (request.method === 'POST') {
        if (!request.headers.get('Content-Type')?.startsWith('application/json')) return json({ error: 'Expected JSON' }, 415);
        const text = await request.text();
        if (text.length > 1024) return json({ error: 'Request too large' }, 413);
        let data;
        try { data = JSON.parse(text); } catch { return json({ error: 'Invalid JSON' }, 400); }
        if (!data || typeof data.trackId !== 'string' || !trackIds.has(data.trackId)
          || typeof data.eventId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(data.eventId)
          || !Number.isFinite(data.listenedSeconds) || data.listenedSeconds < 30) {
          return json({ error: 'Invalid qualified play' }, 400);
        }
        await db.prepare('INSERT INTO song_plays (event_id, track_id, created_at) VALUES (?, ?, ?) ON CONFLICT(event_id) DO NOTHING')
          .bind(data.eventId, data.trackId, Date.now()).run();
      }
      const result = await db.prepare('SELECT track_id, COUNT(*) AS plays FROM song_plays GROUP BY track_id').all<{ track_id: string; plays: number }>();
      const counts = Object.fromEntries(result.results.filter(row => trackIds.has(row.track_id)).map(row => [row.track_id, row.plays]));
      return json({ counts });
    } catch {
      return json({ error: 'Play counts are temporarily unavailable' }, 503);
    }
  };
}
