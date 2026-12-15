// REQ-01.3, REQ-03, REQ-04.3, REQ-05.2, REQ-05.3
import { describe, expect, it } from 'vitest';
import { datosDemo } from '../services/almacenamiento';
import { parsearImporte } from './formato';
import { provinciaDeCodigoPostal } from './provincias';
import { esEmailValido, validarDonacion, validarDonante, validarEntidad, type DatosFormularioDonante } from './validacion';

const donanteOk: DatosFormularioDonante = {
  tipo: 'fisica',
  nombre: 'Nueva Persona Ficticia',
  nif: '00000006Y',
  domicilio: { direccion: 'Calle Prueba, 1', codigoPostal: '50001', localidad: 'Zaragoza', provincia: 'Zaragoza' },
  email: '',
  consentimiento: true,
};

describe('validarDonante', () => {
  it('acepta datos mínimos con email opcional vacío', () => {
    expect(validarDonante(donanteOk)).toEqual({});
  });
  it('sin consentimiento no se puede guardar', () => {
    expect(validarDonante({ ...donanteOk, consentimiento: false })).toHaveProperty('consentimiento');
  });
  it('rechaza NIF duplicado', () => {
    expect(validarDonante({ ...donanteOk, nif: '00000001R' }, ['00000001R']).nif).toMatch(/Ya existe/);
  });
  it('rechaza NIF inválido, CP inexistente y email mal formado', () => {
    const e = validarDonante({ ...donanteOk, nif: '00000006A', domicilio: { ...donanteOk.domicilio, codigoPostal: '99001' }, email: 'mal@' });
    expect(Object.keys(e).sort()).toEqual(['codigoPostal', 'email', 'nif']);
  });
  it('empresa con DNI no es válida', () => {
    expect(validarDonante({ ...donanteOk, tipo: 'juridica' })).toHaveProperty('nif');
  });
});

describe('validarDonacion', () => {
  const base = { importe: '25', fecha: '2026-12-15', formaPago: 'bizum', modalidad: 'puntual', periodicidad: '' };
  it('acepta una donación válida', () => {
    expect(validarDonacion(base, '2026-12-15')).toEqual({});
  });
  it.each(['0', '-5', 'abc', '10,123', ''])('rechaza el importe «%s»', (importe) => {
    expect(validarDonacion({ ...base, importe }, '2026-12-15')).toHaveProperty('importe');
  });
  it('rechaza fechas futuras y anteriores a 2000', () => {
    expect(validarDonacion({ ...base, fecha: '2026-12-16' }, '2026-12-15')).toHaveProperty('fecha');
    expect(validarDonacion({ ...base, fecha: '1999-12-31' }, '2026-12-15')).toHaveProperty('fecha');
  });
  it('periódica exige periodicidad', () => {
    expect(validarDonacion({ ...base, modalidad: 'periodica' }, '2026-12-15')).toHaveProperty('periodicidad');
    expect(validarDonacion({ ...base, modalidad: 'periodica', periodicidad: 'mensual' }, '2026-12-15')).toEqual({});
  });
  it('forma de pago obligatoria', () => {
    expect(validarDonacion({ ...base, formaPago: 'efectivo' }, '2026-12-15')).toHaveProperty('formaPago');
  });
});

describe('validarEntidad', () => {
  it('la ficha de Vida Única es válida', () => {
    expect(validarEntidad(datosDemo().entidad)).toEqual({});
  });
  it('la entidad debe tener CIF válido', () => {
    expect(validarEntidad({ ...datosDemo().entidad, nif: '00000001R' })).toHaveProperty('nif');
    expect(validarEntidad({ ...datosDemo().entidad, nif: 'G99999990' })).toHaveProperty('nif');
  });
});

describe('utilidades', () => {
  it('parsea importes con coma o punto', () => {
    expect(parsearImporte('25,50')).toBe(25.5);
    expect(parsearImporte('25.5 €')).toBe(25.5);
    expect(Number.isNaN(parsearImporte('1.000,00'))).toBe(true);
  });
  it('provincia a partir del código postal', () => {
    expect(provinciaDeCodigoPostal('08001')).toBe('Barcelona');
    expect(provinciaDeCodigoPostal('53001')).toBe('');
  });
  it('email', () => {
    expect(esEmailValido('a@b.es')).toBe(true);
    expect(esEmailValido('a@b')).toBe(false);
  });
});
