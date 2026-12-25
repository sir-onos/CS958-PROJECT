import type { Connect } from './adapter';

/** Picks the adapter for the supplier the API chose. Loaded only when needed, so other pages stay small. */
export const connect: Connect = async (connection, screens, events) => {
  switch (connection.kind) {
    case 'livekit': return (await import('./livekit')).connectLiveKit(connection, screens, events);
    case 'practice': return (await import('./practice')).connectPractice(connection, screens, events);
  }
};
