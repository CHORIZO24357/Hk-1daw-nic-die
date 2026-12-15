// REQ-07, REQ-08, REQ-09.2
import { describe, expect, it } from 'vitest';
import { datosDemo } from '../services/almacenamiento';
import { codigoCertificadoAnual, comprobarCamposArt24, crearCertificadoAnual, crearCertificadoIndividual, nombreArchivoPdf, textoPlanoCertificado } from './certificado';

const HOY = '2026-12-15';

describe('certificado individual (art. 24 Ley 49/2002)', () => {
  const estado = datosDemo();
  const donacion = estado.donaciones.find((d) => d.donanteId === 'dnt-001' && d.fecha === '2026-10-20')!;
  const r = crearCertificadoIndividual(estado, donacion.id, HOY);

  it('se genera correctamente', () => {
    expect(r.ok).toBe(true);
  });

  if (!r.ok) return;
  const c = r.certificado;

  it('incluye denominación, NIF y domicilio de la entidad', () => {
    expect(c.entidad.denominacion).toBe('Asociación Vida Única');
    expect(c.entidad.nif).toBe('G99999997');
    expect(c.entidad.domicilio).toContain('Calle Ejemplo Solidario, 12');
    expect(c.parrafos.introduccion).toContain('G99999997');
  });

  it('incluye nombre, NIF y domicilio fiscal de la persona donante', () => {
    expect(c.donante.nif).toBe('00000001R');
    expect(c.parrafos.certifica).toContain('Lucía Martín Ejemplo');
    expect(c.parrafos.certifica).toContain('00000001R');
    expect(c.parrafos.certifica).toContain('50001 Zaragoza');
  });

  it('menciona expresamente el artículo 16 de la Ley 49/2002', () => {
    expect(c.parrafos.mecenazgo).toContain('entidades beneficiarias del mecenazgo reguladas en el artículo 16 de la Ley 49/2002, de 23 de diciembre');
  });

  it('incluye fecha, importe exacto y forma de pago', () => {
    expect(c.lineas).toEqual([expect.objectContaining({ fecha: '2026-10-20', importe: 150, formaPago: 'Transferencia bancaria' })]);
    expect(c.parrafos.certifica).toMatch(/150,00\s€/);
    expect(c.parrafos.certifica).toContain('20 de octubre de 2026');
  });

  it('incluye el destino y el carácter irrevocable', () => {
    expect(c.parrafos.destino).toContain('en cumplimiento de su finalidad estatutaria');
    expect(c.parrafos.irrevocable).toBe('Que la donación tiene carácter irrevocable, sin perjuicio de lo establecido en las normas imperativas civiles que regulan la revocación de donaciones.');
  });

  it('incluye código único, fecha de emisión y firma', () => {
    expect(c.codigo).toMatch(/^VU-2026-[A-Z2-9]{6}$/);
    expect(c.fechaEmision).toBe(HOY);
    expect(c.entidad.firmanteNombre).toBeTruthy();
    expect(c.parrafos.cierre).toContain('Zaragoza, a 15 de diciembre de 2026');
  });

  it('pasa la comprobación de campos obligatorios', () => {
    expect(comprobarCamposArt24(c)).toEqual([]);
  });

  it('detecta campos que faltan', () => {
    const roto = { ...c, destino: '', donante: { ...c.donante, nif: '123' } };
    expect(comprobarCamposArt24(roto)).toEqual(expect.arrayContaining(['Destino de la donación', 'NIF válido de la persona donante']));
  });

  it('nombre de fichero limpio', () => {
    expect(nombreArchivoPdf(c)).toBe(`Certificado_VidaUnica_2026_00000001R_${c.codigo}.pdf`);
  });

  it('el texto de lectura en voz alta contiene las menciones legales', () => {
    const t = textoPlanoCertificado(c);
    expect(t).toContain('artículo 16');
    expect(t).toContain('irrevocable');
  });
});

describe('reglas de emisión', () => {
  it('no emite si la entidad no está acogida a la Ley 49/2002', () => {
    const estado = datosDemo();
    estado.entidad.acogidaLey49 = false;
    const r = crearCertificadoIndividual(estado, estado.donaciones[0].id, HOY);
    expect(r).toMatchObject({ ok: false });
  });

  it('no emite para donaciones anuladas', () => {
    const estado = datosDemo();
    estado.donaciones[0].estado = 'anulada';
    expect(crearCertificadoIndividual(estado, estado.donaciones[0].id, HOY).ok).toBe(false);
  });

  it('no emite para donantes anonimizados', () => {
    const estado = datosDemo();
    estado.donantes[0].anonimizado = true;
    const id = estado.donaciones.find((d) => d.donanteId === estado.donantes[0].id)!.id;
    expect(crearCertificadoIndividual(estado, id, HOY).ok).toBe(false);
  });
});

describe('certificado anual', () => {
  it('agrupa todas las donaciones confirmadas del ejercicio con total', () => {
    const estado = datosDemo();
    const r = crearCertificadoAnual(estado, 'dnt-004', 2025, HOY);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.certificado.lineas).toHaveLength(12);
    expect(r.certificado.total).toBe(300);
    expect(r.certificado.parrafos.certifica).toContain('las 12 donaciones dinerarias');
    expect(r.certificado.parrafos.irrevocable).toContain('las donaciones tienen carácter irrevocable');
    expect(comprobarCamposArt24(r.certificado)).toEqual([]);
    expect(nombreArchivoPdf(r.certificado)).toBe('Certificado_VidaUnica_2025_00000004G.pdf');
  });

  it('ordena cronológicamente', () => {
    const r = crearCertificadoAnual(datosDemo(), 'dnt-001', 2026, HOY);
    if (!r.ok) throw new Error('debería emitirse');
    expect(r.certificado.lineas.map((l) => l.fecha)).toEqual(['2026-02-14', '2026-10-20']);
    expect(r.certificado.total).toBe(300);
  });

  it('indica que no hay donaciones en un ejercicio vacío', () => {
    const r = crearCertificadoAnual(datosDemo(), 'dnt-003', 2024, HOY);
    expect(r).toEqual({ ok: false, motivo: 'No constan donaciones confirmadas en el ejercicio 2024.' });
  });

  it('el código anual es determinista', () => {
    expect(codigoCertificadoAnual('dnt-001', 2026)).toBe(codigoCertificadoAnual('dnt-001', 2026));
    expect(codigoCertificadoAnual('dnt-001', 2026)).not.toBe(codigoCertificadoAnual('dnt-001', 2025));
  });
});
