// Protección de datos: consentimiento, enmascarado, portabilidad y supresión · REQ-04, REQ-18, REQ-19
import type { AccionConsentimiento, EstadoApp, RegistroConsentimiento } from './tipos';

export const VERSION_POLITICA = 'Política v1.0-2026';

export const FINALIDAD_ALTA = 'Gestión de donaciones, emisión de certificados fiscales y presentación del Modelo 182';
export const FINALIDAD_DONACION = 'Tramitación de la donación y emisión de su certificado fiscal';

export const NOMBRE_ANONIMO = 'Donante anonimizado';

/** "00000001R" → "****0001*". Muestra solo las posiciones 5-8. */
export function enmascararNif(nif: string): string {
  if (!nif) return '—';
  if (nif.length < 9) return '*'.repeat(nif.length);
  return `****${nif.slice(4, 8)}*`;
}

export function crearConsentimiento(
  finalidad: string,
  fechaISO: string = new Date().toISOString(),
  accion: AccionConsentimiento = 'otorgado',
): RegistroConsentimiento {
  return { accion, version: VERSION_POLITICA, finalidad, fechaISO };
}

export interface ExportacionDatos {
  generado: string;
  responsable: { denominacion: string; nif: string; email: string };
  aviso: string;
  persona: unknown;
  consentimientos: RegistroConsentimiento[];
  donaciones: unknown[];
  cuotasPeriodicas: unknown[];
}

/** Derecho de acceso y portabilidad (arts. 15 y 20 RGPD). */
export function exportarDatosDonante(estado: EstadoApp, donanteId: string, fechaISO = new Date().toISOString()): ExportacionDatos {
  const d = estado.donantes.find((x) => x.id === donanteId);
  if (!d) throw new Error('Donante no encontrado');
  return {
    generado: fechaISO,
    responsable: { denominacion: estado.entidad.denominacion, nif: estado.entidad.nif, email: estado.entidad.email },
    aviso: 'Copia de tus datos personales en formato estructurado (art. 20 RGPD). Datos ficticios de demostración.',
    persona: { tipo: d.tipo, nombre: d.nombre, nif: d.nif, domicilio: d.domicilio, email: d.email ?? null, fechaAlta: d.fechaAlta },
    consentimientos: d.consentimientos,
    donaciones: estado.donaciones
      .filter((x) => x.donanteId === donanteId)
      .map(({ fecha, importe, formaPago, modalidad, periodicidad, estado: est, codigoCertificado }) => ({
        fecha, importe, formaPago, modalidad, periodicidad: periodicidad ?? null, estado: est, codigoCertificado,
      })),
    cuotasPeriodicas: estado.cuotas
      .filter((c) => c.donanteId === donanteId)
      .map(({ importe, periodicidad, formaPago, fechaInicio, proximaFecha, activa }) => ({ importe, periodicidad, formaPago, fechaInicio, proximaFecha, activa })),
  };
}

/**
 * Supresión conservando la contabilidad (art. 17.3.b RGPD: obligación legal fiscal).
 * Se eliminan los datos identificativos y se desactivan las cuotas; los importes se mantienen.
 */
export function anonimizarDonante(estado: EstadoApp, donanteId: string, fechaISO = new Date().toISOString()): EstadoApp {
  return {
    ...estado,
    donantes: estado.donantes.map((d) =>
      d.id !== donanteId
        ? d
        : {
            ...d,
            nombre: NOMBRE_ANONIMO,
            nif: '',
            email: undefined,
            domicilio: { direccion: '', codigoPostal: '', localidad: '', provincia: '' },
            anonimizado: true,
            consentimientos: [
              ...d.consentimientos,
              crearConsentimiento('Ejercicio del derecho de supresión: datos identificativos anonimizados', fechaISO, 'anonimizacion'),
            ],
          },
    ),
    cuotas: estado.cuotas.map((c) => (c.donanteId === donanteId ? { ...c, activa: false } : c)),
  };
}

/** Supresión total: borra donante, donaciones y cuotas. */
export function eliminarDonante(estado: EstadoApp, donanteId: string): EstadoApp {
  return {
    ...estado,
    donantes: estado.donantes.filter((d) => d.id !== donanteId),
    donaciones: estado.donaciones.filter((d) => d.donanteId !== donanteId),
    cuotas: estado.cuotas.filter((c) => c.donanteId !== donanteId),
  };
}
