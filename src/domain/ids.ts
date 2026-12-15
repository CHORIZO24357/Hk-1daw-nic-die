// Generación de identificadores y códigos de certificado · REQ-05.5

const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sin 0/O ni 1/I para evitar confusiones

function bytesAleatorios(n: number): Uint8Array {
  const bytes = new Uint8Array(n);
  const c = globalThis.crypto;
  if (c?.getRandomValues) c.getRandomValues(bytes);
  else for (let i = 0; i < n; i++) bytes[i] = Math.floor(Math.random() * 256);
  return bytes;
}

export function codigoAleatorio(longitud = 6): string {
  return Array.from(bytesAleatorios(longitud), (b) => ALFABETO[b % ALFABETO.length]).join('');
}

export function generarId(prefijo: string): string {
  return `${prefijo}-${codigoAleatorio(10).toLowerCase()}`;
}

export function generarCodigoCertificado(anio: number, existentes: Set<string> = new Set()): string {
  let codigo: string;
  do {
    codigo = `VU-${anio}-${codigoAleatorio(6)}`;
  } while (existentes.has(codigo));
  return codigo;
}

/** Hash corto determinista (FNV-1a) para códigos reproducibles, p. ej. del certificado anual. */
export function hashCorto(texto: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36).toUpperCase().padStart(6, '0').slice(-6);
}
