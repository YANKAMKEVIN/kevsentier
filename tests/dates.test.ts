import { describe, expect, it } from 'vitest';
import { addDays, dayKeyOf, diffDays, formatDayLong, isDayKey, isTime, lastDays, minutesOfDay, periodOf, weekdayOf } from '../src/core/dates';

describe('dates', () => {
  it('calcule le jour local avec heure de bascule', () => {
    const t = new Date(2026, 10, 3, 1, 30).getTime();
    expect(dayKeyOf(t)).toBe('2026-11-03');
    expect(dayKeyOf(t, 3)).toBe('2026-11-02');
    expect(dayKeyOf(new Date(2026, 10, 3, 3, 0).getTime(), 3)).toBe('2026-11-03');
  });
  it('ajoute des jours en traversant mois, années et changements d’heure', () => {
    expect(addDays('2026-10-31', 1)).toBe('2026-11-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30');
    expect(addDays('2026-10-24', 2)).toBe('2026-10-26');
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
    expect(diffDays('2026-10-20', '2026-11-02')).toBe(13);
  });
  it('donne le jour de la semaine (0 = lundi)', () => {
    expect(weekdayOf('2026-11-02')).toBe(0);
    expect(weekdayOf('2026-11-08')).toBe(6);
  });
  it('liste les 7 derniers jours dans l’ordre', () => {
    const d = lastDays('2026-11-08');
    expect(d).toHaveLength(7);
    expect(d[0]).toBe('2026-11-02');
    expect(d[6]).toBe('2026-11-08');
  });
  it('valide les formats', () => {
    expect(isDayKey('2026-02-30')).toBe(false);
    expect(isDayKey('2026-02-28')).toBe(true);
    expect(isDayKey(12)).toBe(false);
    expect(isTime('07:15')).toBe(true);
    expect(isTime('24:00')).toBe(false);
    expect(minutesOfDay('19:30')).toBe(1170);
  });
  it('formate en français', () => {
    expect(formatDayLong('2026-11-02')).toBe('lundi 2 novembre');
  });
  it('découpe la journée', () => {
    expect(periodOf(new Date(2026, 1, 1, 7).getTime())).toBe('matin');
    expect(periodOf(new Date(2026, 1, 1, 15).getTime())).toBe('apresmidi');
    expect(periodOf(new Date(2026, 1, 1, 20).getTime())).toBe('soir');
    expect(periodOf(new Date(2026, 1, 1, 23).getTime())).toBe('nuit');
  });
});
