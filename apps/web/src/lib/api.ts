/**
 * The only way browser code reaches the API. The functions are generated from
 * packages/contracts/telemedicine-v1.yaml, and each reply is checked against that contract.
 */
import type { Problem } from '@/api/generated';

export * from '@/api/generated';

/** Turns anything a call can throw into a code that a screen can act on. */
export function problemCode(error: unknown): Problem['code'] {
  if (error && typeof error === 'object' && 'code' in error && typeof error.code === 'string') return error.code as Problem['code'];
  console.error('The API could not be used', error instanceof Error ? error.name : 'unknown error');
  return 'unavailable';
}
