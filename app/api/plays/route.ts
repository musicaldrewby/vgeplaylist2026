import { env } from 'cloudflare:workers';
import playlistSource from '../../../public/playlist.js?raw';
import { createPlayCountApi } from '../../../lib/play-count-api';

// Read the same catalog the browser uses, so future songs require no second list.
const trackIds = new Set([...playlistSource.matchAll(/"id"\s*:\s*"([^"]+)"/g)].map(match => match[1]));
function handle(request: Request) {
  return createPlayCountApi(env.DB!, trackIds)(request);
}
export const GET = handle;
export const POST = handle;
export const OPTIONS = handle;
