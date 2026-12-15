// REQ-11
import { describe, expect, it } from 'vitest';
import { calcularDeduccion, esRecurrente, explicarRecurrencia, porcentajeAplicable, totalesPorAnio } from './fiscal';
import type { Donacion } from './tipos';

function don(donanteId: string, fecha: string, importe: number, estado: Donacion['estado'] = 'confirmada'): Donacion {
  return { id: `${donanteId}-${fecha}-${importe}`, donanteId, fecha, importe, formaPago: 'transferencia', modalidad: 'puntual', estado, codigoCertificado: 'VU-X' };
}

describe('calcularDeduccion · IRPF', () => {
  it('80 % íntegro hasta 250 €', () => {
    const r = calcularDeduccion(100, false);
    expect(r.deduccionTotal).toBe(80);
    expect(r.costeNeto).toBe(20);
    expect(r.faltaPara250).toBe(150);
    expect(r.tramos).toHaveLength(1);
  });

  it('exactamente 250 € → 200 € de deducción', () => {
    const r = calcularDeduccion(250, false);
    expect(r.deduccionTotal).toBe(200);
    expect(r.faltaPara250).toBe(0);
  });

  it('80 % + 40 % sobre el exceso (no recurrente)', () => {
    const r = calcularDeduccion(500, false);
    expect(r.deduccionTotal).toBe(300); // 200 + 250·0,40
    expect(r.tramos[1].porcentaje).toBe(40);
    expect(porcentajeAplicable(r)).toBe('80/40');
  });

  it('80 % + 45 % sobre el exceso (recurrente)', () => {
    const r = calcularDeduccion(300, true);
    expect(r.deduccionTotal).toBe(222.5); // 200 + 50·0,45
    expect(r.costeNeto).toBe(77.5);
    expect(porcentajeAplicable(r)).toBe('80/45');
  });

  it('la recurrencia no afecta si no se superan los 250 €', () => {
    expect(calcularDeduccion(200, true).deduccionTotal).toBe(160);
    expect(porcentajeAplicable(calcularDeduccion(200, true))).toBe('80');
  });

  it('redondea a céntimos', () => {
    expect(calcularDeduccion(10.01, false).deduccionTotal).toBe(8.01);
    expect(calcularDeduccion(250.03, false).deduccionTotal).toBe(200.01);
  });

  it('importe 0 o negativo no deduce', () => {
    expect(calcularDeduccion(0, false).deduccionTotal).toBe(0);
    expect(calcularDeduccion(-5, false).deduccionTotal).toBe(0);
    expect(calcularDeduccion(0, false).porcentajeEfectivo).toBe(0);
  });
});

describe('calcularDeduccion · Impuesto sobre Sociedades', () => {
  it('40 % general', () => {
    const r = calcularDeduccion(1500, false, 'juridica');
    expect(r.regimen).toBe('IS');
    expect(r.deduccionTotal).toBe(600);
    expect(porcentajeAplicable(r)).toBe('40');
  });
  it('50 % si es recurrente', () => {
    expect(calcularDeduccion(1000, true, 'juridica').deduccionTotal).toBe(500);
  });
});

describe('esRecurrente', () => {
  it('cumple con importes crecientes', () => {
    expect(esRecurrente({ 2024: 150, 2025: 200, 2026: 300 }, 2026)).toBe(true);
  });
  it('cumple con importes iguales', () => {
    expect(esRecurrente({ 2024: 100, 2025: 100, 2026: 100 }, 2026)).toBe(true);
  });
  it('no cumple si bajó en el año anterior (N-1 < N-2)', () => {
    expect(esRecurrente({ 2024: 400, 2025: 150, 2026: 300 }, 2026)).toBe(false);
  });
  it('no cumple si este año dona menos que el anterior', () => {
    expect(esRecurrente({ 2024: 150, 2025: 300, 2026: 275 }, 2026)).toBe(false);
  });
  it('no cumple sin donación en N-2', () => {
    expect(esRecurrente({ 2025: 100, 2026: 500 }, 2026)).toBe(false);
  });
  it('explica el motivo en lenguaje claro', () => {
    expect(explicarRecurrencia({ 2024: 400, 2025: 150, 2026: 300 }, 2026)).toMatch(/2025 donó menos/);
    expect(explicarRecurrencia({ 2024: 150, 2025: 200, 2026: 300 }, 2026)).toMatch(/es donante recurrente/);
  });
});

describe('totalesPorAnio', () => {
  it('suma solo donaciones confirmadas del donante', () => {
    const lista = [don('a', '2026-01-01', 10.1), don('a', '2026-05-01', 20.2), don('a', '2026-06-01', 99, 'anulada'), don('b', '2026-01-01', 50), don('a', '2025-03-01', 5)];
    expect(totalesPorAnio(lista, 'a')).toEqual({ 2025: 5, 2026: 30.3 });
  });
});
