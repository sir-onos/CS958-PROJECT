import type { CallConnection } from '../../src/api/generated/types.gen.ts';

export type Role = 'patient' | 'clinician';

/**
 * Everything the platform asks of a video supplier. This is the shape of ADR-003's `VideoProvider`.
 * To add one, write a file like livekit.ts, list it in index.ts, and add its half in src/video.
 */
export interface VideoSupplier {
  id: string;
  /** Can it take a new call now? Must answer quickly, and give false instead of failing. */
  isUp(): Promise<boolean>;
  /**
   * A pass for one room and one person. Never give a supplier a name or an appointment id.
   * `encryptionKey` is for the two people only. An adapter passes it to the browser, never to the supplier.
   */
  join(call: { room: string; attempt: number; encryptionKey: string }, role: Role): Promise<CallConnection>;
  /** Ends the call for everyone. The caller carries on if this fails, because the supplier may be down. */
  close(room: string): Promise<void>;
}
