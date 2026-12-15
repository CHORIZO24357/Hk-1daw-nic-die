// Métricas del cuadro de mando e impacto social · REQ-13
import { calcularDeduccion, donacionesConfirmadas, esRecurrente, totalesPorAnio } from './fiscal';
import { anioDe, redondear2, sumarImportes } from './formato';
import { importeAnualCuota } from './periodicas';
import type { EstadoApp, FormaPago } from './tipos';
import { FORMAS_PAGO } from './tipos';

/** Equivalencias ilustrativas (orientativas) para explicar el impacto. */
export const EQUIVALENCIAS = {
  cestaBasica: { coste: 30, texto: 'cestas básicas de alimentos para una familia durante una semana' },
  horaAcompanamiento: { coste: 15, texto: 'horas de acompañamiento social a una persona' },
} as const;

export interface Serie {
  etiqueta: string;
  valor: number;
}

export interface Metricas {
  anio: number;
  totalRecaudado: number;
  numDonaciones: number;
  numDonantes: number;
  donacionMedia: number;
  numRecurrentes: number;
  porcentajeRecurrentes: number;
  cuotasActivas: number;
  ingresoAnualComprometido: number;
  deduccionesEstimadas: number;
  costeNetoDonantes: number;
  porAnio: Serie[];
  porMes: Serie[];
  porFormaPago: Serie[];
  cestas: number;
  horas: number;
  variacionAnterior: number | null;
}

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

export function calcularMetricas(estado: EstadoApp, anio: number, anios: readonly number[] = [2024, 2025, 2026]): Metricas {
  const confirmadas = donacionesConfirmadas(estado.donaciones);
  const delAnio = confirmadas.filter((d) => anioDe(d.fecha) === anio);
  const totalRecaudado = sumarImportes(delAnio.map((d) => d.importe));
  const donantesAnio = [...new Set(delAnio.map((d) => d.donanteId))];

  let deducciones = 0;
  let recurrentes = 0;
  for (const id of donantesAnio) {
    const totales = totalesPorAnio(estado.donaciones, id);
    const rec = esRecurrente(totales, anio);
    if (rec) recurrentes++;
    const tipo = estado.donantes.find((d) => d.id === id)?.tipo ?? 'fisica';
    deducciones += Math.round(calcularDeduccion(totales[anio] ?? 0, rec, tipo).deduccionTotal * 100);
  }
  const deduccionesEstimadas = deducciones / 100;

  const porAnio = anios.map((a) => ({
    etiqueta: String(a),
    valor: sumarImportes(confirmadas.filter((d) => anioDe(d.fecha) === a).map((d) => d.importe)),
  }));
  const porMes = MESES.map((m, i) => ({
    etiqueta: m,
    valor: sumarImportes(delAnio.filter((d) => Number(d.fecha.slice(5, 7)) === i + 1).map((d) => d.importe)),
  }));
  const porFormaPago = (Object.keys(FORMAS_PAGO) as FormaPago[]).map((f) => ({
    etiqueta: FORMAS_PAGO[f],
    valor: sumarImportes(delAnio.filter((d) => d.formaPago === f).map((d) => d.importe)),
  }));

  const activas = estado.cuotas.filter((c) => c.activa);
  const anterior = porAnio.find((s) => s.etiqueta === String(anio - 1))?.valor ?? 0;

  return {
    anio,
    totalRecaudado,
    numDonaciones: delAnio.length,
    numDonantes: donantesAnio.length,
    donacionMedia: delAnio.length ? redondear2(totalRecaudado / delAnio.length) : 0,
    numRecurrentes: recurrentes,
    porcentajeRecurrentes: donantesAnio.length ? Math.round((recurrentes / donantesAnio.length) * 100) : 0,
    cuotasActivas: activas.length,
    ingresoAnualComprometido: sumarImportes(activas.map(importeAnualCuota)),
    deduccionesEstimadas,
    costeNetoDonantes: redondear2(totalRecaudado - deduccionesEstimadas),
    porAnio,
    porMes,
    porFormaPago,
    cestas: Math.floor(totalRecaudado / EQUIVALENCIAS.cestaBasica.coste),
    horas: Math.floor(totalRecaudado / EQUIVALENCIAS.horaAcompanamiento.coste),
    variacionAnterior: anterior > 0 ? Math.round(((totalRecaudado - anterior) / anterior) * 100) : null,
  };
}
