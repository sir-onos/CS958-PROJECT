import { AccessToken, RoomServiceClient, TrackSource } from 'livekit-server-sdk';
import type { VideoSupplier } from './supplier.ts';

/** LiveKit, on this computer or hosted. The default keys are the public ones of `livekit-server --dev`. */
export function liveKit(url: string, key = 'devkey', secret = 'secret'): VideoSupplier {
  const rooms = new RoomServiceClient(url, key, secret, { requestTimeout: 2, failover: false });
  return {
    id: `livekit ${url}`,
    isUp: () => rooms.listRooms([]).then(() => true, () => false),
    async join({ room, attempt, encryptionKey }, role) {
      const token = new AccessToken(key, secret, { identity: role, ttl: '2m' });
      token.addGrant({
        roomJoin: true, room, canSubscribe: true, canPublishData: false,
        canPublishSources: [TrackSource.CAMERA, TrackSource.MICROPHONE],
      });
      return { kind: 'livekit', attempt, url: url.replace(/^http/, 'ws'), token: await token.toJwt(), encryptionKey };
    },
    close: (room) => rooms.deleteRoom(room),
  };
}
