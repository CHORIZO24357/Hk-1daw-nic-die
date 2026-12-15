// REQ-01.2, REQ-03.2
import { describe, expect, it } from 'vitest';
import { digitoControlCif, letraDni, normalizarNif, tipoPersonaDeNif, validarNif, validarNifSegunPersona } from './nif';

describe('validarNif · DNI', () => {
  it.each(['00000001R', '00000002W', '00000003A', '00000004G', '00000005M', '12345678Z'])('acepta %s', (nif) => {
    expect(validarNif(nif)).toMatchObject({ valido: true, tipo: 'DNI' });
  });

  it('rechaza una letra incorrecta', () => {
    const r = validarNif('00000001A');
    expect(r.valido).toBe(false);
    expect(r.error).toMatch(/letra/);
  });

  it('calcula la letra con módulo 23', () => {
    expect(letraDni(0)).toBe('T');
    expect(letraDni(22)).toBe('E');
    expect(letraDni(23)).toBe('T');
  });

  it('normaliza minúsculas, espacios, puntos y guiones', () => {
    expect(normalizarNif(' 00.000.001-r ')).toBe('00000001R');
    expect(validarNif('00000001r').valido).toBe(true);
  });
});

describe('validarNif · NIE', () => {
  it.each(['X0000000T', 'Y0000000Z', 'Z0000000M'])('acepta %s', (nie) => {
    expect(validarNif(nie)).toMatchObject({ valido: true, tipo: 'NIE' });
  });
  it('rechaza un NIE con letra errónea', () => {
    expect(validarNif('X0000000A').valido).toBe(false);
  });
});

describe('validarNif · CIF', () => {
  it('calcula el dígito de control oficial', () => {
    expect(digitoControlCif('9999999')).toBe(7);
  });
  it.each(['G99999997', 'B99999997'])('acepta %s', (cif) => {
    expect(validarNif(cif)).toMatchObject({ valido: true, tipo: 'CIF' });
  });
  it('acepta letra de control en entidades que la exigen (P, Q, R, S, N, W)', () => {
    // 9999999 → dígito 7 → letra G
    expect(validarNif('Q9999999G').valido).toBe(true);
    expect(validarNif('Q99999997').valido).toBe(false);
  });
  it('exige número de control en sociedades A, B, E, H', () => {
    expect(validarNif('B9999999G').valido).toBe(false);
  });
  it('G admite número o letra', () => {
    expect(validarNif('G9999999G').valido).toBe(true);
  });
  it('rechaza un dígito de control erróneo', () => {
    expect(validarNif('G99999990').valido).toBe(false);
  });
});

describe('formato y tipo de persona', () => {
  it.each(['', '123', 'ABCDEFGHI', '0000000R', 'I99999997'])('rechaza el formato %s', (v) => {
    expect(validarNif(v).valido).toBe(false);
  });
  it('una persona física no puede usar CIF', () => {
    expect(validarNifSegunPersona('B99999997', 'fisica').valido).toBe(false);
  });
  it('una entidad no puede usar DNI', () => {
    expect(validarNifSegunPersona('00000001R', 'juridica').valido).toBe(false);
  });
  it('deduce el tipo de persona', () => {
    expect(tipoPersonaDeNif('B99999997')).toBe('juridica');
    expect(tipoPersonaDeNif('X0000000T')).toBe('fisica');
  });
});
