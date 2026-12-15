// Modelo de datos del dominio · REQ-01, REQ-03, REQ-05, REQ-10, REQ-20

export type FormaPago = 'transferencia' | 'tarjeta' | 'domiciliacion' | 'bizum';
export type Modalidad = 'puntual' | 'periodica';
export type Periodicidad = 'mensual' | 'trimestral' | 'anual';
export type TipoPersona = 'fisica' | 'juridica';
export type EstadoDonacion = 'confirmada' | 'anulada';

export const FORMAS_PAGO: Record<FormaPago, string> = {
  transferencia: 'Transferencia bancaria',
  tarjeta: 'Tarjeta',
  domiciliacion: 'Domiciliación bancaria',
  bizum: 'Bizum',
};

export const PERIODICIDADES: Record<Periodicidad, string> = {
  mensual: 'Mensual',
  trimestral: 'Trimestral',
  anual: 'Anual',
};

export interface Domicilio {
  direccion: string;
  codigoPostal: string;
  localidad: string;
  provincia: string;
}

export interface Entidad {
  denominacion: string;
  marca: string;
  nif: string;
  domicilio: Domicilio;
  email: string;
  telefono: string;
  mision: string;
  destinoDonaciones: string;
  logoDataUrl: string | null;
  logoAlt: string;
  acogidaLey49: boolean;
  firmanteNombre: string;
  firmanteCargo: string;
}

export type AccionConsentimiento = 'otorgado' | 'rectificacion' | 'anonimizacion';

export interface RegistroConsentimiento {
  accion: AccionConsentimiento;
  version: string;
  finalidad: string;
  fechaISO: string;
}

export interface Donante {
  id: string;
  tipo: TipoPersona;
  nombre: string;
  nif: string;
  domicilio: Domicilio;
  email?: string;
  fechaAlta: string;
  consentimientos: RegistroConsentimiento[];
  anonimizado: boolean;
}

export interface Donacion {
  id: string;
  donanteId: string;
  fecha: string; // AAAA-MM-DD
  importe: number; // euros, 2 decimales
  formaPago: FormaPago;
  modalidad: Modalidad;
  periodicidad?: Periodicidad;
  cuotaId?: string;
  estado: EstadoDonacion;
  codigoCertificado: string;
}

export interface CuotaPeriodica {
  id: string;
  donanteId: string;
  importe: number;
  periodicidad: Periodicidad;
  formaPago: FormaPago;
  fechaInicio: string;
  proximaFecha: string;
  activa: boolean;
}

export interface Seguridad {
  protegerPanel: boolean;
  sal: string;
  hashPin: string;
}

export interface EstadoApp {
  version: 1;
  entidad: Entidad;
  donantes: Donante[];
  donaciones: Donacion[];
  cuotas: CuotaPeriodica[];
  seguridad: Seguridad;
}
