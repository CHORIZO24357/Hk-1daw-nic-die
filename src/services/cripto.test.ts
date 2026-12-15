// REQ-20
import { describe, expect, it } from 'vitest';
import { datosDemo } from './almacenamiento';
import { compararSeguro, crearSeguridad, hashPin, PIN_DEMO_PUBLICO, sha256Hex, verificarPin } from './cripto';

describe('SHA-256 con Web Crypto', () => {
  it('coincide con el vector de prueba conocido', async () => {
    expect(await sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });

  it('el hash del dataset corresponde al PIN de demo con su sal', async () => {
    const { seguridad } = datosDemo();
    expect(await hashPin(PIN_DEMO_PUBLICO, seguridad.sal)).toBe(seguridad.hashPin);
  });

  it('el dataset no guarda el PIN en claro', () => {
    expect(JSON.stringify(datosDemo())).not.toContain(PIN_DEMO_PUBLICO);
  });
});

describe('verificarPin', () => {
  it('acepta el PIN correcto y rechaza el incorrecto', async () => {
    const { seguridad } = datosDemo();
    expect(await verificarPin(PIN_DEMO_PUBLICO, seguridad)).toBe(true);
    expect(await verificarPin('vidaunica2026', seguridad)).toBe(false);
    expect(await verificarPin('', seguridad)).toBe(false);
  });

  it('un PIN nuevo usa sal aleatoria distinta', async () => {
    const a = await crearSeguridad('nuevoPin123');
    const b = await crearSeguridad('nuevoPin123');
    expect(a.sal).not.toBe(b.sal);
    expect(a.hashPin).not.toBe(b.hashPin);
    expect(await verificarPin('nuevoPin123', a)).toBe(true);
  });

  it('comparación en tiempo constante', () => {
    expect(compararSeguro('abc', 'abc')).toBe(true);
    expect(compararSeguro('abc', 'abd')).toBe(false);
    expect(compararSeguro('abc', 'abcd')).toBe(false);
  });
});
