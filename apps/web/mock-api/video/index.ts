import { liveKit } from './livekit.ts';
import type { VideoSupplier } from './supplier.ts';

/** Needs no server, so the screens work before any supplier is set up. */
const practice: VideoSupplier = {
  id: 'practice',
  isUp: async () => true,
  join: async ({ attempt }) => ({ kind: 'practice', attempt }),
  close: async () => {},
};

/**
 * Suppliers in the order they are tried. LIVEKIT_URLS can name several LiveKit servers, separated by
 * commas, to try out one going down. Practice comes last, for when none is running.
 */
export function suppliersFromEnv(): VideoSupplier[] {
  const urls = (process.env.LIVEKIT_URLS ?? 'http://127.0.0.1:7880').split(',').filter(Boolean);
  return [...urls.map((url) => liveKit(url.trim(), process.env.LIVEKIT_API_KEY, process.env.LIVEKIT_API_SECRET)), practice];
}
