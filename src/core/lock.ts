import type { ParentLock } from './types';

/** Le code parent ne protège que contre les petits doigts : haché et salé, jamais stocké en clair. */
export function isValidPin(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}

async function sha256Hex(text: string): Promise<string> {
  const buf = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function randomSalt(): string {
  const bytes = new Uint8Array(12);
  globalThis.crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function makeLock(pin: string, salt = randomSalt()): Promise<ParentLock> {
  if (!isValidPin(pin)) throw new Error('Le code doit faire 4 chiffres');
  return { salt, hash: await sha256Hex(`${salt}:${pin}`) };
}

export async function checkPin(lock: ParentLock, pin: string): Promise<boolean> {
  if (!isValidPin(pin)) return false;
  return (await sha256Hex(`${lock.salt}:${pin}`)) === lock.hash;
}

/** Question « réservée aux grands » pour réinitialiser un code oublié. */
export function adultChallenge(seed: number): { question: string; answer: number } {
  const a = 6 + (seed % 7);
  const b = 7 + (Math.floor(seed / 7) % 6);
  return { question: `${a} × ${b}`, answer: a * b };
}

/** Anti-acharnement : délai après plusieurs codes faux. */
export function lockoutMs(failures: number): number {
  if (failures < 3) return 0;
  return Math.min(60_000, 5_000 * 2 ** (failures - 3));
}
