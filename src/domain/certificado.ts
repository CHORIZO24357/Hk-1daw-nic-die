// Certificado de donación (art. 24 Ley 49/2002) · REQ-07, REQ-08, REQ-09.2, REQ-09.3
// Los párrafos legales se redactan AQUÍ y se reutilizan en pantalla y en PDF.
import { donacionesConfirmadas } from './fiscal';
import { anioDe, euros, fechaLarga, sumarImportes } from './formato';
import { hashCorto } from './ids';
import { validarNif } from './nif';
import type { Domicilio, EstadoApp, TipoPersona } from './tipos';
import { FORMAS_PAGO, PERIODICIDADES } from './tipos';

export interface LineaCertificado {
  fecha: string;
  importe: number;
  formaPago: string;
  modalidad: string;
  codigo: string;
}

export interface DatosCertificado {
  tipo: 'individual' | 'anual';
  codigo: string;
  ejercicio: number;
  fechaEmision: string;
  lugarEmision: string;
  entidad: {
    denominacion: string;
    marca: string;
    nif: string;
    domicilio: string;
    email: string;
    telefono: string;
    logoDataUrl: string | null;
    logoAlt: string;
    firmanteNombre: string;
    firmanteCargo: string;
  };
  donante: { nombre: string; nif: string; domicilio: string; tipo: TipoPersona };
  lineas: LineaCertificado[];
  total: number;
  destino: string;
  parrafos: {
    introduccion: string;
    certifica: string;
    mecenazgo: string;
    destino: string;
    irrevocable: string;
    cierre: string;
  };
}

export type ResultadoCertificado = { ok: true; certificado: DatosCertificado } | { ok: false; motivo: string };

export const TEXTO_ARTICULO_16 = 'artículo 16 de la Ley 49/2002, de 23 de diciembre';

export function domicilioTexto(d: Domicilio): string {
  return `${d.direccion}, ${d.codigoPostal} ${d.localidad} (${d.provincia})`;
}

function textoMecenazgo(denominacion: string): string {
  return `Que ${denominacion} está incluida entre las entidades beneficiarias del mecenazgo reguladas en el ${TEXTO_ARTICULO_16}, de régimen fiscal de las entidades sin fines lucrativos y de los incentivos fiscales al mecenazgo, y se encuentra acogida al régimen fiscal especial establecido en el Título II de dicha ley.`;
}

function base(estado: EstadoApp, donanteId: string): ResultadoCertificado | { ok: true; parcial: Omit<DatosCertificado, 'tipo' | 'codigo' | 'ejercicio' | 'lineas' | 'total' | 'parrafos' | 'fechaEmision'> } {
  const { entidad } = estado;
  if (!entidad.acogidaLey49) {
    return { ok: false, motivo: 'La ficha de la entidad no confirma la acogida al régimen fiscal de la Ley 49/2002. Sin esa condición no se pueden emitir certificados con derecho a deducción.' };
  }
  const donante = estado.donantes.find((d) => d.id === donanteId);
  if (!donante) return { ok: false, motivo: 'No se encuentra la persona donante.' };
  if (donante.anonimizado) return { ok: false, motivo: 'Los datos de esta persona donante se anonimizaron a petición suya. No es posible emitir certificados nominativos.' };
  return {
    ok: true,
    parcial: {
      lugarEmision: entidad.domicilio.localidad,
      entidad: {
        denominacion: entidad.denominacion,
        marca: entidad.marca,
        nif: entidad.nif,
        domicilio: domicilioTexto(entidad.domicilio),
        email: entidad.email,
        telefono: entidad.telefono,
        logoDataUrl: entidad.logoDataUrl,
        logoAlt: entidad.logoAlt,
        firmanteNombre: entidad.firmanteNombre,
        firmanteCargo: entidad.firmanteCargo,
      },
      donante: { nombre: donante.nombre, nif: donante.nif, domicilio: domicilioTexto(donante.domicilio), tipo: donante.tipo },
      destino: entidad.destinoDonaciones,
    },
  };
}

function parrafos(p: { entidad: DatosCertificado['entidad']; donante: DatosCertificado['donante']; destino: string; lugarEmision: string }, certifica: string, plural: boolean, fechaEmision: string): DatosCertificado['parrafos'] {
  const destino = p.destino.trim().replace(/\.$/, '');
  return {
    introduccion: `${p.entidad.firmanteNombre}, en calidad de ${p.entidad.firmanteCargo} de ${p.entidad.denominacion}, con NIF ${p.entidad.nif} y domicilio fiscal en ${p.entidad.domicilio},`,
    certifica,
    mecenazgo: textoMecenazgo(p.entidad.denominacion),
    destino: `Que ${plural ? 'los importes donados se destinarán' : 'el importe donado se destinará'}, en cumplimiento de su finalidad estatutaria, a ${destino.charAt(0).toLowerCase()}${destino.slice(1)}.`,
    irrevocable: `Que ${plural ? 'las donaciones tienen' : 'la donación tiene'} carácter irrevocable, sin perjuicio de lo establecido en las normas imperativas civiles que regulan la revocación de donaciones.`,
    cierre: `Y para que conste a los efectos previstos en el artículo 24 de la Ley 49/2002, de 23 de diciembre, se expide el presente certificado en ${p.lugarEmision}, a ${fechaLarga(fechaEmision)}.`,
  };
}

function etiquetaModalidad(modalidad: string, periodicidad?: string): string {
  if (modalidad !== 'periodica') return 'Puntual';
  return `Periódica${periodicidad ? ` (${PERIODICIDADES[periodicidad as keyof typeof PERIODICIDADES].toLowerCase()})` : ''}`;
}

/** Certificado de una donación concreta · REQ-07 */
export function crearCertificadoIndividual(estado: EstadoApp, donacionId: string, hoy: string): ResultadoCertificado {
  const donacion = estado.donaciones.find((d) => d.id === donacionId);
  if (!donacion) return { ok: false, motivo: 'No se encuentra la donación indicada.' };
  if (donacion.estado !== 'confirmada') return { ok: false, motivo: 'Esta donación está anulada y no genera certificado.' };
  const b = base(estado, donacion.donanteId);
  if (!('parcial' in b)) return b;
  const p = b.parcial;
  const formaPago = FORMAS_PAGO[donacion.formaPago];
  const certifica = `Que ${p.donante.nombre}, con NIF ${p.donante.nif} y domicilio fiscal en ${p.donante.domicilio}, ha realizado a esta entidad una donación dineraria por importe de ${euros(donacion.importe)} el día ${fechaLarga(donacion.fecha)}, mediante ${formaPago.toLowerCase()}.`;
  return {
    ok: true,
    certificado: {
      ...p,
      tipo: 'individual',
      codigo: donacion.codigoCertificado,
      ejercicio: anioDe(donacion.fecha),
      fechaEmision: hoy,
      lineas: [{ fecha: donacion.fecha, importe: donacion.importe, formaPago, modalidad: etiquetaModalidad(donacion.modalidad, donacion.periodicidad), codigo: donacion.codigoCertificado }],
      total: donacion.importe,
      parrafos: parrafos(p, certifica, false, hoy),
    },
  };
}

export function codigoCertificadoAnual(donanteId: string, anio: number): string {
  return `VU-A${anio}-${hashCorto(`${donanteId}:${anio}`)}`;
}

/** Certificado anual agrupado por ejercicio · REQ-08 */
export function crearCertificadoAnual(estado: EstadoApp, donanteId: string, anio: number, hoy: string): ResultadoCertificado {
  const b = base(estado, donanteId);
  if (!('parcial' in b)) return b;
  const donaciones = donacionesConfirmadas(estado.donaciones, donanteId)
    .filter((d) => anioDe(d.fecha) === anio)
    .sort((x, y) => x.fecha.localeCompare(y.fecha));
  if (donaciones.length === 0) return { ok: false, motivo: `No constan donaciones confirmadas en el ejercicio ${anio}.` };
  const p = b.parcial;
  const total = sumarImportes(donaciones.map((d) => d.importe));
  const certifica = `Que ${p.donante.nombre}, con NIF ${p.donante.nif} y domicilio fiscal en ${p.donante.domicilio}, ha realizado a esta entidad durante el ejercicio ${anio} ${donaciones.length === 1 ? 'la donación dineraria que se detalla' : `las ${donaciones.length} donaciones dinerarias que se detallan`} a continuación, por un importe total de ${euros(total)}.`;
  return {
    ok: true,
    certificado: {
      ...p,
      tipo: 'anual',
      codigo: codigoCertificadoAnual(donanteId, anio),
      ejercicio: anio,
      fechaEmision: hoy,
      lineas: donaciones.map((d) => ({
        fecha: d.fecha,
        importe: d.importe,
        formaPago: FORMAS_PAGO[d.formaPago],
        modalidad: etiquetaModalidad(d.modalidad, d.periodicidad),
        codigo: d.codigoCertificado,
      })),
      total,
      parrafos: parrafos(p, certifica, donaciones.length > 1, hoy),
    },
  };
}

/** Devuelve los campos obligatorios del art. 24 que faltan (lista vacía = certificado válido). */
export function comprobarCamposArt24(c: DatosCertificado): string[] {
  const faltan: string[] = [];
  if (!c.entidad.denominacion.trim()) faltan.push('Denominación de la entidad');
  if (!validarNif(c.entidad.nif).valido) faltan.push('NIF válido de la entidad');
  if (!c.entidad.domicilio.trim()) faltan.push('Domicilio fiscal de la entidad');
  if (!c.donante.nombre.trim()) faltan.push('Nombre o razón social de la persona donante');
  if (!validarNif(c.donante.nif).valido) faltan.push('NIF válido de la persona donante');
  if (!c.donante.domicilio.trim()) faltan.push('Domicilio fiscal de la persona donante');
  if (!c.parrafos.mecenazgo.includes(TEXTO_ARTICULO_16)) faltan.push('Mención al artículo 16 de la Ley 49/2002');
  if (c.lineas.length === 0 || c.lineas.some((l) => !l.fecha || !(l.importe > 0))) faltan.push('Fecha e importe de la donación');
  if (c.lineas.some((l) => !l.formaPago)) faltan.push('Forma de pago');
  if (!c.destino.trim()) faltan.push('Destino de la donación');
  if (!c.parrafos.irrevocable.includes('irrevocable')) faltan.push('Carácter irrevocable de la donación');
  if (!c.codigo.trim()) faltan.push('Código único de certificado');
  if (!c.fechaEmision) faltan.push('Fecha de emisión');
  if (!c.entidad.firmanteNombre.trim()) faltan.push('Firma de la entidad');
  return faltan;
}

function marcaArchivo(marca: string): string {
  return marca.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]/g, '') || 'Entidad';
}

/** REQ-09.2 · Certificado_VidaUnica_2026_00000001R.pdf */
export function nombreArchivoPdf(c: DatosCertificado): string {
  const baseNombre = `Certificado_${marcaArchivo(c.entidad.marca)}_${c.ejercicio}_${c.donante.nif}`;
  return c.tipo === 'anual' ? `${baseNombre}.pdf` : `${baseNombre}_${c.codigo}.pdf`;
}

/** Texto plano del certificado (lectura en voz alta). */
export function textoPlanoCertificado(c: DatosCertificado): string {
  const lineas = c.lineas.map((l) => `${fechaLarga(l.fecha)}: ${euros(l.importe)}, ${l.formaPago}.`).join(' ');
  return [
    `Certificado de donación ${c.tipo === 'anual' ? `anual del ejercicio ${c.ejercicio}` : ''}. Código ${c.codigo}.`,
    c.parrafos.introduccion, 'Certifica:', c.parrafos.certifica,
    c.tipo === 'anual' ? `Detalle: ${lineas} Total: ${euros(c.total)}.` : '',
    c.parrafos.mecenazgo, c.parrafos.destino, c.parrafos.irrevocable, c.parrafos.cierre,
  ].filter(Boolean).join(' ');
}
