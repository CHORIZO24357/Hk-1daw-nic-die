// Cuotas periódicas · REQ-05.4, REQ-10
import { generarCodigoCertificado, generarId } from './ids';
import { anioDe } from './formato';
import type { CuotaPeriodica, Donacion, EstadoApp, Periodicidad } from './tipos';

const MESES_POR_PERIODO: Record<Periodicidad, number> = { mensual: 1, trimestral: 3, anual: 12 };

/** Suma un periodo a una fecha AAAA-MM-DD ajustando a fin de mes (31-ene + 1 mes = 28/29-feb). */
export function sumarPeriodo(fecha: string, periodicidad: Periodicidad, diaOriginal?: number): string {
  const [a, m, d] = fecha.split('-').map(Number);
  const dia = diaOriginal ?? d;
  const totalMeses = (m - 1) + MESES_POR_PERIODO[periodicidad];
  const anio = a + Math.floor(totalMeses / 12);
  const mes = (totalMeses % 12) + 1;
  const ultimoDia = new Date(Date.UTC(anio, mes, 0)).getUTCDate();
  return `${anio}-${String(mes).padStart(2, '0')}-${String(Math.min(dia, ultimoDia)).padStart(2, '0')}`;
}

export interface ResultadoCuota {
  estado: EstadoApp;
  donacion: Donacion;
}

/**
 * Registra (simula el cobro de) la siguiente cuota: crea la donación en la fecha prevista
 * —o en `hoy` si la prevista es futura— y avanza la próxima fecha.
 */
export function registrarSiguienteCuota(estado: EstadoApp, cuotaId: string, hoy: string): ResultadoCuota {
  const cuota = estado.cuotas.find((c) => c.id === cuotaId);
  if (!cuota) throw new Error('Cuota no encontrada');
  if (!cuota.activa) throw new Error('La cuota está pausada');
  const fecha = cuota.proximaFecha > hoy ? hoy : cuota.proximaFecha;
  const codigos = new Set(estado.donaciones.map((d) => d.codigoCertificado));
  const donacion: Donacion = {
    id: generarId('don'),
    donanteId: cuota.donanteId,
    fecha,
    importe: cuota.importe,
    formaPago: cuota.formaPago,
    modalidad: 'periodica',
    periodicidad: cuota.periodicidad,
    cuotaId: cuota.id,
    estado: 'confirmada',
    codigoCertificado: generarCodigoCertificado(anioDe(fecha), codigos),
  };
  const diaOriginal = Number(cuota.fechaInicio.slice(8, 10));
  const cuotaActualizada: CuotaPeriodica = { ...cuota, proximaFecha: sumarPeriodo(cuota.proximaFecha, cuota.periodicidad, diaOriginal) };
  return {
    donacion,
    estado: {
      ...estado,
      donaciones: [...estado.donaciones, donacion],
      cuotas: estado.cuotas.map((c) => (c.id === cuotaId ? cuotaActualizada : c)),
    },
  };
}

/** Importe anual comprometido por una cuota. */
export function importeAnualCuota(c: CuotaPeriodica): number {
  return Math.round(c.importe * 100 * (12 / MESES_POR_PERIODO[c.periodicidad])) / 100;
}
