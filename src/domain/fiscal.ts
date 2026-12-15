// Motor fiscal: deducciones IRPF / IS y recurrencia (Ley 49/2002 arts. 19 y 20, redacción RDL 6/2023) · REQ-11
import { anioDe, redondear2, sumarImportes } from './formato';
import type { Donacion, EstadoApp, TipoPersona } from './tipos';

export const ANIOS_FISCALES = [2024, 2025, 2026] as const;
export const LIMITE_TRAMO_80 = 250;

export const PORCENTAJES = {
  irpfTramo: 80,
  irpfExceso: 40,
  irpfExcesoRecurrente: 45,
  is: 40,
  isRecurrente: 50,
} as const;

export type Totales = Record<number, number>;

export interface Tramo {
  etiqueta: string;
  base: number;
  porcentaje: number;
  deduccion: number;
}

export interface ResultadoDeduccion {
  regimen: 'IRPF' | 'IS';
  base: number;
  recurrente: boolean;
  tramos: Tramo[];
  deduccionTotal: number;
  costeNeto: number;
  porcentajeEfectivo: number;
  /** Lo que falta para agotar el tramo del 80 % (solo IRPF). */
  faltaPara250: number;
}

export function donacionesConfirmadas(donaciones: Donacion[], donanteId?: string): Donacion[] {
  return donaciones.filter((d) => d.estado === 'confirmada' && (donanteId === undefined || d.donanteId === donanteId));
}

export function totalesPorAnio(donaciones: Donacion[], donanteId: string): Totales {
  const porAnio: Record<number, number[]> = {};
  for (const d of donacionesConfirmadas(donaciones, donanteId)) {
    const a = anioDe(d.fecha);
    (porAnio[a] ??= []).push(d.importe);
  }
  const totales: Totales = {};
  for (const [a, lista] of Object.entries(porAnio)) totales[Number(a)] = sumarImportes(lista);
  return totales;
}

/**
 * Criterio de recurrencia adoptado (ver steering normativa-fiscal-espana.md):
 * Total(N-2) > 0 ∧ Total(N-1) ≥ Total(N-2) ∧ Total(N) ≥ Total(N-1)
 */
export function esRecurrente(totales: Totales, anio: number): boolean {
  const t2 = totales[anio - 2] ?? 0;
  const t1 = totales[anio - 1] ?? 0;
  const t0 = totales[anio] ?? 0;
  return t2 > 0 && t1 >= t2 && t0 >= t1;
}

function aCentimos(n: number): number {
  return Math.round(n * 100);
}

export function calcularDeduccion(base: number, recurrente: boolean, tipo: TipoPersona = 'fisica'): ResultadoDeduccion {
  const b = Math.max(0, redondear2(base));
  const tramos: Tramo[] = [];

  if (tipo === 'juridica') {
    const pct = recurrente ? PORCENTAJES.isRecurrente : PORCENTAJES.is;
    tramos.push({ etiqueta: `Impuesto sobre Sociedades (${pct} %)`, base: b, porcentaje: pct, deduccion: aCentimos(b * pct) / 10000 });
  } else {
    const tramo = Math.min(b, LIMITE_TRAMO_80);
    const exceso = redondear2(Math.max(0, b - LIMITE_TRAMO_80));
    tramos.push({
      etiqueta: `Primeros ${LIMITE_TRAMO_80} €`,
      base: tramo,
      porcentaje: PORCENTAJES.irpfTramo,
      deduccion: aCentimos(tramo * PORCENTAJES.irpfTramo) / 10000,
    });
    if (exceso > 0) {
      const pct = recurrente ? PORCENTAJES.irpfExcesoRecurrente : PORCENTAJES.irpfExceso;
      tramos.push({
        etiqueta: recurrente ? 'Exceso sobre 250 € (donante recurrente)' : 'Exceso sobre 250 €',
        base: exceso,
        porcentaje: pct,
        deduccion: aCentimos(exceso * pct) / 10000,
      });
    }
  }

  const deduccionTotal = sumarImportes(tramos.map((t) => t.deduccion));
  return {
    regimen: tipo === 'juridica' ? 'IS' : 'IRPF',
    base: b,
    recurrente,
    tramos,
    deduccionTotal,
    costeNeto: redondear2(b - deduccionTotal),
    porcentajeEfectivo: b > 0 ? redondear2((deduccionTotal / b) * 100) : 0,
    faltaPara250: tipo === 'juridica' ? 0 : redondear2(Math.max(0, LIMITE_TRAMO_80 - b)),
  };
}

/** Texto del porcentaje aplicable para el Modelo 182: "80", "80/40", "80/45", "40" o "50". */
export function porcentajeAplicable(r: ResultadoDeduccion): string {
  return r.tramos.map((t) => String(t.porcentaje)).join('/');
}

export interface DeduccionDonante {
  totales: Totales;
  anio: number;
  base: number;
  recurrente: boolean;
  resultado: ResultadoDeduccion;
}

/** Calcula la deducción de un donante del sistema; `extra` simula «¿y si dono X € más?». */
export function deduccionDeDonante(estado: EstadoApp, donanteId: string, anio: number, extra = 0): DeduccionDonante {
  const donante = estado.donantes.find((d) => d.id === donanteId);
  const tipo: TipoPersona = donante?.tipo ?? 'fisica';
  const totales = { ...totalesPorAnio(estado.donaciones, donanteId) };
  if (extra > 0) totales[anio] = sumarImportes([totales[anio] ?? 0, extra]);
  const base = totales[anio] ?? 0;
  const recurrente = esRecurrente(totales, anio);
  return { totales, anio, base, recurrente, resultado: calcularDeduccion(base, recurrente, tipo) };
}

/** Explicación en lenguaje claro de por qué es o no recurrente. */
export function explicarRecurrencia(totales: Totales, anio: number): string {
  const t2 = totales[anio - 2] ?? 0;
  const t1 = totales[anio - 1] ?? 0;
  const t0 = totales[anio] ?? 0;
  if (t2 <= 0) return `No consta donación en ${anio - 2}: hacen falta donaciones en los dos ejercicios anteriores.`;
  if (t1 < t2) return `En ${anio - 1} donó menos que en ${anio - 2}: la recurrencia exige mantener o aumentar el importe cada año.`;
  if (t0 < t1) return `En ${anio} lleva donado menos que en ${anio - 1}: si iguala o supera ese importe, será recurrente.`;
  return `Ha donado en ${anio - 2}, ${anio - 1} y ${anio} con importe igual o creciente: es donante recurrente.`;
}
