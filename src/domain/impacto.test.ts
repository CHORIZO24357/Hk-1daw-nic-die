// REQ-13
import { describe, expect, it } from 'vitest';
import { datosDemo } from '../services/almacenamiento';
import { calcularMetricas } from './impacto';

describe('calcularMetricas', () => {
  const m = calcularMetricas(datosDemo(), 2026);

  it('totales del ejercicio', () => {
    expect(m.totalRecaudado).toBe(3055);
    expect(m.numDonantes).toBe(7);
    expect(m.numRecurrentes).toBe(1);
    expect(m.porcentajeRecurrentes).toBe(14);
  });

  it('series por año, mes y forma de pago suman el total', () => {
    expect(m.porAnio.map((s) => s.etiqueta)).toEqual(['2024', '2025', '2026']);
    expect(m.porMes).toHaveLength(12);
    const sumaMes = m.porMes.reduce((s, x) => s + x.valor, 0);
    const sumaForma = m.porFormaPago.reduce((s, x) => s + x.valor, 0);
    expect(sumaMes).toBeCloseTo(m.totalRecaudado);
    expect(sumaForma).toBeCloseTo(m.totalRecaudado);
  });

  it('cuotas activas, compromiso anual y equivalencias', () => {
    expect(m.cuotasActivas).toBe(2);
    expect(m.ingresoAnualComprometido).toBe(380);
    expect(m.cestas).toBe(Math.floor(3055 / 30));
    expect(m.deduccionesEstimadas).toBeGreaterThan(0);
    expect(m.costeNetoDonantes).toBeCloseTo(m.totalRecaudado - m.deduccionesEstimadas);
  });
});
