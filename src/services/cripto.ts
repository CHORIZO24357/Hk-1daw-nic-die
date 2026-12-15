// Hash SHA-256 con Web Crypto API para el PIN del panel · REQ-20
import type { Seguridad } from '../domain/tipos';

/**
 * PIN público de DEMOSTRACIÓN. No es un secreto: se muestra en la pantalla de acceso
 * para el jurado. El código nunca lo compara en claro: solo se compara su hash.
 */
export const PIN_DEMO_PUBLICO = 'VidaUnica2026';

function webCrypto(): Crypto {
  const c = globalThis.crypto;
  if (!c?.subtle) throw new Error('Este navegador no permite el cifrado seguro (Web Crypto). Abre la aplicación en http://localhost o https.');
  return c;
}

export async function sha256Hex(texto: string): Promise<string> {
  const buffer = await webCrypto().subtle.digest('SHA-256', new TextEncoder().encode(texto));
  return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function hashPin(pin: string, sal: string): Promise<string> {
  return sha256Hex(`${sal}:${pin}`);
}

/** Comparación en tiempo constante para no filtrar información por temporización. */
export function compararSeguro(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function verificarPin(pin: string, seguridad: Seguridad): Promise<boolean> {
  const h = await hashPin(pin, seguridad.sal);
  return compararSeguro(h, seguridad.hashPin);
}

export function generarSal(): string {
  const bytes = new Uint8Array(16);
  webCrypto().getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function crearSeguridad(pin: string, protegerPanel = true): Promise<Seguridad> {
  const sal = generarSal();
  return { protegerPanel, sal, hashPin: await hashPin(pin, sal) };
}
