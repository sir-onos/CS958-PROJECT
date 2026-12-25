import { ConnectionState, ExternalE2EEKeyProvider, Room, RoomEvent, isE2EESupported, type RemoteTrack } from 'livekit-client';
import type { LiveKitConnection } from '@/api/generated';
import type { Connect } from './adapter';

/** Calls are encrypted end to end. A browser that cannot do that is refused, never let in unencrypted. */
export const connectLiveKit: Connect<LiveKitConnection> = async (connection, { mine, theirs }, events) => {
  if (!isE2EESupported()) throw new Error('This browser cannot encrypt calls end to end');
  const worker = new Worker(new URL('livekit-client/e2ee-worker', import.meta.url), { type: 'module' });
  const keyProvider = new ExternalE2EEKeyProvider();
  const room = new Room({ adaptiveStream: true, dynacast: true, encryption: { keyProvider, worker } });
  let left = false;
  const leave = async () => {
    left = true;
    await room.disconnect();
    worker.terminate();
  };

  const showOther = () => events.onOther(room.remoteParticipants.size > 0);
  room
    .on(RoomEvent.TrackSubscribed, (track: RemoteTrack) => { track.attach(theirs); })
    .on(RoomEvent.TrackUnsubscribed, (track: RemoteTrack) => { track.detach(theirs); })
    .on(RoomEvent.LocalTrackPublished, ({ videoTrack }) => { videoTrack?.attach(mine); })
    .on(RoomEvent.ParticipantConnected, showOther)
    .on(RoomEvent.ParticipantDisconnected, showOther)
    .on(RoomEvent.ConnectionStateChanged, (state) => {
      if (left) return;
      if (state === ConnectionState.Connected) events.onState('connected');
      else if (state === ConnectionState.Disconnected) events.onState('lost');
      else if (state !== ConnectionState.Connecting) events.onState('reconnecting');
    });

  try {
    await keyProvider.setKey(connection.encryptionKey);
    await room.setE2EEEnabled(true);
    await room.connect(connection.url, connection.token);
  } catch (error) {
    await leave();
    throw error;
  }
  showOther();
  const me = room.localParticipant;
  // One at a time, so that a blocked camera still leaves a working microphone.
  await me.setMicrophoneEnabled(true).catch(events.onDeviceProblem);
  await me.setCameraEnabled(true).catch(events.onDeviceProblem);
  return {
    setMicrophone: async (on) => { await me.setMicrophoneEnabled(on); },
    setCamera: async (on) => { await me.setCameraEnabled(on); },
    leave,
  };
};
