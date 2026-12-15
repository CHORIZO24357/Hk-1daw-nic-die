// Lectura en voz alta con la voz del navegador (es-ES) · REQ-15.5, REQ-15.6

export type EstadoVoz = 'parado' | 'leyendo' | 'pausado';

export function vozDisponible(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

/** Trocea en frases de ≤ 220 caracteres (Chrome corta los textos largos). */
export function trocear(texto: string, max = 220): string[] {
  const frases = texto.replace(/\s+/g, ' ').trim().match(/[^.!?;:]+[.!?;:]*/g) ?? [];
  const trozos: string[] = [];
  let actual = '';
  for (const f of frases) {
    if ((actual + f).length > max && actual) {
      trozos.push(actual.trim());
      actual = '';
    }
    if (f.length > max) {
      for (let i = 0; i < f.length; i += max) trozos.push(f.slice(i, i + max).trim());
    } else actual += f;
  }
  if (actual.trim()) trozos.push(actual.trim());
  return trozos.filter(Boolean);
}

function vozEspanola(): SpeechSynthesisVoice | undefined {
  const voces = window.speechSynthesis.getVoices();
  return voces.find((v) => v.lang === 'es-ES') ?? voces.find((v) => v.lang.toLowerCase().startsWith('es'));
}

export function leer(texto: string, alTerminar: () => void): void {
  if (!vozDisponible()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const trozos = trocear(texto);
  const voz = vozEspanola();
  trozos.forEach((t, i) => {
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'es-ES';
    if (voz) u.voice = voz;
    u.rate = 0.95;
    if (i === trozos.length - 1) u.onend = alTerminar;
    synth.speak(u);
  });
  if (trozos.length === 0) alTerminar();
}

export function pausar(): void {
  if (vozDisponible()) window.speechSynthesis.pause();
}

export function reanudar(): void {
  if (vozDisponible()) window.speechSynthesis.resume();
}

export function detener(): void {
  if (vozDisponible()) window.speechSynthesis.cancel();
}

const SELECTOR_BLOQUES = 'h1, h2, h3, h4, p, li, dt, dd, caption, th, td, legend, label, figcaption, blockquote';

/**
 * Obtiene el texto a leer: el del certificado si está en pantalla (`data-lectura-texto`),
 * o los bloques de texto del contenido principal (sin elementos ocultos ni `.no-leer`).
 */
export function textoDePantalla(): string {
  const cert = document.querySelector<HTMLElement>('[data-lectura-texto]');
  if (cert?.dataset.lecturaTexto) return cert.dataset.lecturaTexto;
  const main = document.getElementById('contenido-principal');
  if (!main) return '';
  const partes: string[] = [];
  main.querySelectorAll<HTMLElement>(SELECTOR_BLOQUES).forEach((el) => {
    if (el.closest('.no-leer, [aria-hidden="true"], [hidden]')) return;
    if (el.parentElement?.closest(SELECTOR_BLOQUES)) return; // evita leer dos veces bloques anidados
    const t = el.textContent?.replace(/\s+/g, ' ').trim();
    if (t) partes.push(/[.!?:]$/.test(t) ? t : `${t}.`);
  });
  return partes.join(' ');
}
