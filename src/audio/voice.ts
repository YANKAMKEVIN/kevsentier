/** Lecture à voix haute (synthèse vocale du système, en français). */
let enabled = true;

export function setVoiceEnabled(v: boolean): void {
  enabled = v;
  if (!v) stopSpeaking();
}

export function speak(text: string): void {
  if (!enabled || typeof speechSynthesis === 'undefined') return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'fr-FR';
    u.rate = 0.92;
    u.pitch = 1.1;
    const fr = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('fr'));
    if (fr) u.voice = fr;
    speechSynthesis.speak(u);
  } catch {
    /* pas de voix disponible : silencieux */
  }
}

export function stopSpeaking(): void {
  try {
    if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
  } catch {
    /* ignoré */
  }
}
