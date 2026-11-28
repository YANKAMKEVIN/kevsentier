/**
 * Sons synthétisés (WebAudio) : aucun fichier à charger, fonctionne hors ligne,
 * timbres doux de carillon pour ne pas sur-exciter les enfants.
 */
export type Sfx = 'tap' | 'tache' | 'annule' | 'etoile' | 'fanfare' | 'cloche' | 'erreur' | 'page' | 'autocollant';

let ctx: AudioContext | null = null;
let enabled = true;

export function setSoundEnabled(v: boolean): void {
  enabled = v;
}

function audio(): AudioContext | null {
  if (!enabled) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function note(c: AudioContext, freq: number, start: number, dur: number, vol = 0.18, type: OscillatorType = 'sine'): void {
  const t = c.currentTime + start;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
  // Harmonique cristalline pour l'effet « carillon ».
  if (type === 'sine' && vol > 0.08) {
    const o2 = c.createOscillator();
    const g2 = c.createGain();
    o2.frequency.setValueAtTime(freq * 2.01, t);
    g2.gain.setValueAtTime(0.0001, t);
    g2.gain.exponentialRampToValueAtTime(vol * 0.25, t + 0.01);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.6);
    o2.connect(g2).connect(c.destination);
    o2.start(t);
    o2.stop(t + dur);
  }
}

const C5 = 523.25, D5 = 587.33, E5 = 659.25, G5 = 783.99, A5 = 880, C6 = 1046.5, E6 = 1318.5, G4 = 392;

export function play(s: Sfx): void {
  const c = audio();
  if (!c) return;
  switch (s) {
    case 'tap': return note(c, 880, 0, 0.06, 0.05, 'triangle');
    case 'page': return note(c, 660, 0, 0.08, 0.04, 'triangle');
    case 'tache': [C5, E5, G5].forEach((f, i) => note(c, f, i * 0.07, 0.35)); return;
    case 'annule': [E5, C5].forEach((f, i) => note(c, f, i * 0.08, 0.2, 0.08, 'triangle')); return;
    case 'etoile': [C6, E6].forEach((f, i) => note(c, f, i * 0.05, 0.25, 0.08)); return;
    case 'autocollant': [G5, C6, E6, G5 * 2].forEach((f, i) => note(c, f, i * 0.06, 0.4, 0.1)); return;
    case 'fanfare': [C5, E5, G5, C6, G5, C6].forEach((f, i) => note(c, f, i * 0.11, i === 5 ? 0.9 : 0.3, 0.16)); return;
    case 'cloche': [A5, E5, A5].forEach((f, i) => note(c, f, i * 0.35, 0.9, 0.16)); return;
    case 'erreur': [D5, G4].forEach((f, i) => note(c, f, i * 0.1, 0.18, 0.07, 'triangle')); return;
  }
}
