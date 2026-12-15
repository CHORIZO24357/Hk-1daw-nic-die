// REQ-10
import { describe, expect, it } from 'vitest';
import { datosDemo } from '../services/almacenamiento';
import { esRecurrente, totalesPorAnio } from './fiscal';
import { importeAnualCuota, registrarSiguienteCuota, sumarPeriodo } from './periodicas';

describe('sumarPeriodo', () => {
  it('suma meses, trimestres y años', () => {
    expect(sumarPeriodo('2026-01-05', 'mensual')).toBe('2026-02-05');
    expect(sumarPeriodo('2026-11-05', 'trimestral')).toBe('2027-02-05');
    expect(sumarPeriodo('2026-03-01', 'anual')).toBe('2027-03-01');
  });
  it('ajusta a fin de mes y conserva el día original', () => {
    expect(sumarPeriodo('2026-01-31', 'mensual')).toBe('2026-02-28');
    expect(sumarPeriodo('2026-02-28', 'mensual', 31)).toBe('2026-03-31');
    expect(sumarPeriodo('2028-01-31', 'mensual')).toBe('2028-02-29');
  });
});

describe('registrarSiguienteCuota', () => {
  it('crea la donación en la fecha prevista y avanza la próxima fecha', () => {
    const estado = datosDemo();
    const { estado: nuevo, donacion } = registrarSiguienteCuota(estado, 'cuo-001', '2026-12-15');
    expect(donacion).toMatchObject({ donanteId: 'dnt-004', fecha: '2026-12-05', importe: 25, modalidad: 'periodica', cuotaId: 'cuo-001', estado: 'confirmada' });
    expect(donacion.codigoCertificado).toMatch(/^VU-2026-/);
    expect(nuevo.cuotas.find((c) => c.id === 'cuo-001')?.proximaFecha).toBe('2027-01-05');
    expect(nuevo.donaciones).toHaveLength(estado.donaciones.length + 1);
  });

  it('demuestra que registrar la cuota de diciembre convierte a 00000004G en recurrente', () => {
    const estado = datosDemo();
    expect(esRecurrente(totalesPorAnio(estado.donaciones, 'dnt-004'), 2026)).toBe(false);
    const { estado: nuevo } = registrarSiguienteCuota(estado, 'cuo-001', '2026-12-15');
    expect(totalesPorAnio(nuevo.donaciones, 'dnt-004')[2026]).toBe(300);
    expect(esRecurrente(totalesPorAnio(nuevo.donaciones, 'dnt-004'), 2026)).toBe(true);
  });

  it('si la próxima fecha es futura registra con fecha de hoy', () => {
    const { donacion } = registrarSiguienteCuota(datosDemo(), 'cuo-002', '2026-12-15');
    expect(donacion.fecha).toBe('2026-12-15');
  });

  it('no permite cobrar una cuota pausada', () => {
    const estado = datosDemo();
    estado.cuotas[0].activa = false;
    expect(() => registrarSiguienteCuota(estado, estado.cuotas[0].id, '2026-12-15')).toThrow(/pausada/);
  });

  it('calcula el importe anual comprometido', () => {
    const [mensual, trimestral] = datosDemo().cuotas;
    expect(importeAnualCuota(mensual)).toBe(300);
    expect(importeAnualCuota(trimestral)).toBe(80);
  });
});
