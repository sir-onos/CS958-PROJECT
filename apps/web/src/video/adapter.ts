import type { CallConnection } from '@/api/generated';

export interface Screens { mine: HTMLVideoElement; theirs: HTMLVideoElement }

export interface VideoEvents {
  onState(state: 'connected' | 'reconnecting' | 'lost'): void;
  /** Whether the other person is in the call. */
  onOther(present: boolean): void;
}

export interface VideoSession {
  setMicrophone(on: boolean): Promise<void>;
  setCamera(on: boolean): Promise<void>;
  leave(): Promise<void>;
}

/**
 * The browser half of a video supplier. The screens know only this, never a supplier's own code.
 * It rejects if it cannot connect. A blocked camera or microphone is not a failure to connect:
 * the call goes on, and `onDeviceProblem` is called.
 */
export type Connect<C extends CallConnection = CallConnection> =
  (connection: C, screens: Screens, events: VideoEvents & { onDeviceProblem(): void }) => Promise<VideoSession>;
