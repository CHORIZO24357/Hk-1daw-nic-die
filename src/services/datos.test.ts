// REQ-21 · El dataset sintético cubre los escenarios fiscales de la demo
import { describe, expect, it } from 'vitest';
import { deduccionDeDonante } from '../domain/fiscal';
import { validarNif, validarNifSegunPersona } from '../domain/nif';
import { codigoProvincia, esCodigoPostalValido } from '../domain/provincias';
import { cargarEstado, datosDemo, esEstadoValido } from './almacenamiento';

const estado = datosDemo();
const porNif = (nif: string) => estado.donantes.find((d) => d.nif === nif)!;
const ded = (nif: string, anio = 2026) => deduccionDeDonante(estado, porNif(nif).id, anio);

describe('integridad del dataset', () => {
  it('es un estado válido con al menos 6 donantes', () => {
    expect(esEstadoValido(estado)).toBe(true);
    expect(estado.donantes.length).toBeGreaterThanOrEqual(6);
  });

  it('todos los NIF son válidos y coherentes con el tipo de persona', () => {
    expect(validarNif(estado.entidad.nif)).toMatchObject({ valido: true, tipo: 'CIF' });
    for (const d of estado.donantes) expect(validarNifSegunPersona(d.nif, d.tipo).valido, d.nif).toBe(true);
  });

  it('códigos postales válidos y provincias variadas', () => {
    expect(estado.donantes.every((d) => esCodigoPostalValido(d.domicilio.codigoPostal))).toBe(true);
    expect(new Set(estado.donantes.map((d) => codigoProvincia(d.domicilio.codigoPostal)))).toEqual(new Set(['50', '28', '08', '41', '46']));
  });

  it('códigos de certificado únicos y donaciones con importe > 0', () => {
    const codigos = estado.donaciones.map((d) => d.codigoCertificado);
    expect(new Set(codigos).size).toBe(codigos.length);
    expect(estado.donaciones.every((d) => d.importe > 0 && estado.donantes.some((x) => x.id === d.donanteId))).toBe(true);
  });

  it('no hay fechas posteriores al día de la demo', () => {
    expect(estado.donaciones.every((d) => d.fecha <= '2026-12-15')).toBe(true);
  });
});

describe('escenarios fiscales 2026', () => {
  it('00000001R: recurrente → 80 % + 45 %', () => {
    expect(ded('00000001R')).toMatchObject({ recurrente: true, base: 300 });
    expect(ded('00000001R').resultado.deduccionTotal).toBe(222.5);
  });
  it('00000002W: > 250 € sin recurrencia → 80 % + 40 %', () => {
    expect(ded('00000002W')).toMatchObject({ recurrente: false, base: 500 });
    expect(ded('00000002W').resultado.deduccionTotal).toBe(300);
  });
  it('00000003A: ≤ 250 € → 80 % y le faltan 150 €', () => {
    expect(ded('00000003A').resultado).toMatchObject({ deduccionTotal: 80, faltaPara250: 150 });
  });
  it('00000004G: cuota mensual activa', () => {
    expect(estado.cuotas.some((c) => c.donanteId === porNif('00000004G').id && c.activa && c.periodicidad === 'mensual')).toBe(true);
    expect(ded('00000004G')).toMatchObject({ recurrente: false, base: 275 });
  });
  it('00000004G: «¿y si dono 25 € más?» le hace recurrente', () => {
    const r = deduccionDeDonante(estado, porNif('00000004G').id, 2026, 25);
    expect(r.recurrente).toBe(true);
    expect(r.resultado.deduccionTotal).toBe(222.5);
  });
  it('00000005M: bajó en 2025 → no recurrente', () => {
    expect(ded('00000005M').totales).toMatchObject({ 2024: 400, 2025: 150, 2026: 300 });
    expect(ded('00000005M').recurrente).toBe(false);
  });
  it('B99999997: empresa en Impuesto sobre Sociedades al 40 %', () => {
    expect(porNif('B99999997')).toMatchObject({ tipo: 'juridica', nombre: 'Talleres Demo Horizonte S.L.' });
    expect(ded('B99999997').resultado).toMatchObject({ regimen: 'IS', deduccionTotal: 600 });
  });
});

describe('cargarEstado sin navegador', () => {
  it('devuelve los datos de demo', () => {
    expect(cargarEstado().origen).toBe('demo');
  });
});
