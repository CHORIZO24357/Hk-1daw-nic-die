// Utilidades de formato es-ES y aritmética en céntimos · REQ-11 (redondeo), REQ-14

const fmtEuros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
const fmtNumero2 = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false });

export function redondear2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function sumarImportes(importes: number[]): number {
  return importes.reduce((acc, i) => acc + Math.round(i * 100), 0) / 100;
}

export function euros(n: number): string {
  return fmtEuros.format(n);
}

/** 1234.5 → "1234,50" (para CSV) */
export function decimalComa(n: number): string {
  return fmtNumero2.format(n);
}

/** "2026-03-05" → "05/03/2026" */
export function fechaCorta(iso: string): string {
  const [a, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${a}`;
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/** "2026-12-15" → "15 de diciembre de 2026" */
export function fechaLarga(iso: string): string {
  const [a, m, d] = iso.slice(0, 10).split('-').map(Number);
  return `${d} de ${MESES[m - 1]} de ${a}`;
}

/** Fecha local de hoy en formato AAAA-MM-DD. */
export function hoyISO(fecha: Date = new Date()): string {
  const a = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, '0');
  const d = String(fecha.getDate()).padStart(2, '0');
  return `${a}-${m}-${d}`;
}

export function anioDe(iso: string): number {
  return Number(iso.slice(0, 4));
}

/** Convierte texto del usuario ("25,50" o "25.50") en número o NaN. */
export function parsearImporte(texto: string): number {
  const limpio = texto.trim().replace(/\s|€/g, '');
  if (!/^\d+([.,]\d{1,2})?$/.test(limpio)) return Number.NaN;
  return Number(limpio.replace(',', '.'));
}
