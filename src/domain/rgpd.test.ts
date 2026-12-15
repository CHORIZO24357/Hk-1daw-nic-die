// REQ-04.4, REQ-18, REQ-19
import { describe, expect, it } from 'vitest';
import { datosDemo } from '../services/almacenamiento';
import { anonimizarDonante, crearConsentimiento, eliminarDonante, enmascararNif, exportarDatosDonante, NOMBRE_ANONIMO, VERSION_POLITICA } from './rgpd';

describe('enmascararNif', () => {
  it('muestra solo las posiciones 5-8', () => {
    expect(enmascararNif('00000001R')).toBe('****0001*');
    expect(enmascararNif('B99999997')).toBe('****9999*');
    expect(enmascararNif('X0000000T')).toBe('****0000*');
  });
  it('no filtra valores cortos o vacíos', () => {
    expect(enmascararNif('')).toBe('—');
    expect(enmascararNif('1234')).toBe('****');
  });
});

describe('consentimiento versionado', () => {
  it('registra versión, finalidad y fecha ISO', () => {
    const c = crearConsentimiento('Prueba', '2026-12-15T09:30:00.000Z');
    expect(c).toEqual({ accion: 'otorgado', version: VERSION_POLITICA, finalidad: 'Prueba', fechaISO: '2026-12-15T09:30:00.000Z' });
    expect(VERSION_POLITICA).toBe('Política v1.0-2026');
  });
  it('los donantes del dataset tienen consentimiento registrado', () => {
    expect(datosDemo().donantes.every((d) => d.consentimientos.some((c) => c.accion === 'otorgado' && c.version === VERSION_POLITICA))).toBe(true);
  });
});

describe('derechos ARSULIPO', () => {
  it('exporta datos, consentimientos, donaciones y cuotas propios', () => {
    const e = exportarDatosDonante(datosDemo(), 'dnt-004', '2026-12-15T10:00:00Z');
    expect(e.persona).toMatchObject({ nif: '00000004G', nombre: 'Carmen Ruiz Demo' });
    expect(e.donaciones).toHaveLength(30);
    expect(e.cuotasPeriodicas).toHaveLength(1);
    expect(JSON.stringify(e)).not.toContain('00000001R'); // no incluye datos de otras personas
  });

  it('anonimiza conservando los importes', () => {
    const antes = datosDemo();
    const despues = anonimizarDonante(antes, 'dnt-004', '2026-12-15T10:00:00Z');
    const d = despues.donantes.find((x) => x.id === 'dnt-004')!;
    expect(d).toMatchObject({ nombre: NOMBRE_ANONIMO, nif: '', anonimizado: true, email: undefined });
    expect(d.domicilio).toEqual({ direccion: '', codigoPostal: '', localidad: '', provincia: '' });
    expect(d.consentimientos.at(-1)).toMatchObject({ accion: 'anonimizacion', fechaISO: '2026-12-15T10:00:00Z' });
    expect(despues.donaciones.filter((x) => x.donanteId === 'dnt-004')).toHaveLength(30);
    expect(despues.cuotas.find((c) => c.donanteId === 'dnt-004')?.activa).toBe(false);
    expect(antes.donantes.find((x) => x.id === 'dnt-004')?.nombre).toBe('Carmen Ruiz Demo'); // inmutable
  });

  it('elimina todo: donante, donaciones y cuotas', () => {
    const e = eliminarDonante(datosDemo(), 'dnt-004');
    expect(e.donantes.find((x) => x.id === 'dnt-004')).toBeUndefined();
    expect(e.donaciones.some((x) => x.donanteId === 'dnt-004')).toBe(false);
    expect(e.cuotas.some((x) => x.donanteId === 'dnt-004')).toBe(false);
  });
});
