import { describe, expect, it } from 'vitest';
import { adultChallenge, checkPin, isValidPin, lockoutMs, makeLock } from '../src/core/lock';

describe('code parent', () => {
  it('hache et vérifie', async () => {
    const lock = await makeLock('2468', 'sel');
    expect(lock.hash).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(lock)).not.toContain('2468');
    expect(await checkPin(lock, '2468')).toBe(true);
    expect(await checkPin(lock, '2469')).toBe(false);
    expect(await checkPin(lock, 'abcd')).toBe(false);
  });
  it('sel différent, hachage différent', async () => {
    const a = await makeLock('1111');
    const b = await makeLock('1111');
    expect(a.hash).not.toBe(b.hash);
  });
  it('valide le format', async () => {
    expect(isValidPin('123')).toBe(false);
    expect(isValidPin('12345')).toBe(false);
    await expect(makeLock('12a4')).rejects.toThrow();
  });
  it('question pour adulte cohérente', () => {
    for (let s = 0; s < 50; s++) {
      const { question, answer } = adultChallenge(s);
      const [a, b] = question.split(' × ').map(Number);
      expect(a! * b!).toBe(answer);
      expect(answer).toBeGreaterThanOrEqual(42);
    }
  });
  it('délai croissant après erreurs', () => {
    expect(lockoutMs(2)).toBe(0);
    expect(lockoutMs(3)).toBe(5000);
    expect(lockoutMs(4)).toBe(10000);
    expect(lockoutMs(20)).toBe(60000);
  });
});
