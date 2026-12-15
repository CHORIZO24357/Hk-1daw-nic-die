// Reglas de validación de formularios · REQ-01.3, REQ-03, REQ-04.3, REQ-05.2, REQ-05.3
import { hoyISO, parsearImporte } from './formato';
import { validarNif, validarNifSegunPersona } from './nif';
import { esCodigoPostalValido } from './provincias';
import type { Domicilio, Entidad, TipoPersona } from './tipos';

export type Errores = Record<string, string>;

const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function esEmailValido(email: string): boolean {
  return RE_EMAIL.test(email.trim());
}

export function validarDomicilio(d: Domicilio, prefijo = ''): Errores {
  const e: Errores = {};
  if (d.direccion.trim().length < 5) e[`${prefijo}direccion`] = 'Escribe la dirección completa (calle, número…).';
  if (!esCodigoPostalValido(d.codigoPostal.trim())) e[`${prefijo}codigoPostal`] = 'El código postal debe tener 5 cifras y existir (por ejemplo, 50001).';
  if (d.localidad.trim().length < 2) e[`${prefijo}localidad`] = 'Escribe la localidad.';
  if (!d.provincia.trim()) e[`${prefijo}provincia`] = 'Elige la provincia.';
  return e;
}

export interface DatosFormularioDonante {
  tipo: TipoPersona;
  nombre: string;
  nif: string;
  domicilio: Domicilio;
  email: string;
  consentimiento: boolean;
}

export function validarDonante(datos: DatosFormularioDonante, nifsExistentes: string[] = []): Errores {
  const e: Errores = {};
  if (datos.nombre.trim().length < 3) {
    e.nombre = datos.tipo === 'juridica' ? 'Escribe la razón social completa.' : 'Escribe tu nombre y apellidos.';
  }
  const nif = validarNifSegunPersona(datos.nif, datos.tipo);
  if (!nif.valido) e.nif = nif.error ?? 'NIF no válido.';
  else if (nifsExistentes.includes(nif.normalizado)) e.nif = 'Ya existe una persona donante con este NIF. Identifícate en lugar de registrarte.';
  Object.assign(e, validarDomicilio(datos.domicilio));
  if (datos.email.trim() && !esEmailValido(datos.email)) e.email = 'El email no tiene un formato válido (ejemplo: nombre@correo.es).';
  if (!datos.consentimiento) e.consentimiento = 'Para guardar tus datos necesitamos que marques la casilla de consentimiento.';
  return e;
}

export interface DatosFormularioDonacion {
  importe: string;
  fecha: string;
  formaPago: string;
  modalidad: string;
  periodicidad: string;
}

export function validarDonacion(datos: DatosFormularioDonacion, hoy: string = hoyISO()): Errores {
  const e: Errores = {};
  const importe = parsearImporte(datos.importe);
  if (Number.isNaN(importe)) e.importe = 'Escribe un importe en euros con hasta 2 decimales (por ejemplo, 25 o 25,50).';
  else if (importe <= 0) e.importe = 'El importe debe ser mayor que 0 €.';
  else if (importe > 1_000_000) e.importe = 'El importe máximo admitido en la demo es 1.000.000 €.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datos.fecha) || Number.isNaN(Date.parse(datos.fecha))) e.fecha = 'Indica una fecha válida.';
  else if (datos.fecha > hoy) e.fecha = 'La fecha no puede ser posterior a hoy.';
  else if (datos.fecha < '2000-01-01') e.fecha = 'La fecha no puede ser anterior al año 2000.';
  if (!['transferencia', 'tarjeta', 'domiciliacion', 'bizum'].includes(datos.formaPago)) e.formaPago = 'Elige una forma de pago.';
  if (!['puntual', 'periodica'].includes(datos.modalidad)) e.modalidad = 'Elige si la donación es puntual o periódica.';
  else if (datos.modalidad === 'periodica' && !['mensual', 'trimestral', 'anual'].includes(datos.periodicidad)) {
    e.periodicidad = 'Elige cada cuánto quieres donar.';
  }
  return e;
}

export function validarEntidad(ent: Entidad): Errores {
  const e: Errores = {};
  if (ent.denominacion.trim().length < 3) e.denominacion = 'Escribe la denominación social.';
  if (ent.marca.trim().length < 2) e.marca = 'Escribe la marca visible.';
  const nif = validarNif(ent.nif);
  if (!nif.valido) e.nif = nif.error ?? 'NIF no válido.';
  else if (nif.tipo !== 'CIF') e.nif = 'La entidad debe identificarse con un CIF (por ejemplo, G99999997).';
  Object.assign(e, validarDomicilio(ent.domicilio));
  if (!esEmailValido(ent.email)) e.email = 'Escribe un email de contacto válido.';
  if (!/^\+?[\d\s]{9,16}$/.test(ent.telefono.trim())) e.telefono = 'Escribe un teléfono válido (9 cifras, con prefijo opcional).';
  if (ent.mision.trim().length < 20) e.mision = 'Describe la misión en al menos 20 caracteres.';
  if (ent.destinoDonaciones.trim().length < 20) e.destinoDonaciones = 'Describe el destino de las donaciones (aparece en el certificado).';
  if (ent.logoAlt.trim().length < 5) e.logoAlt = 'Describe el logotipo para las personas que usan lector de pantalla.';
  if (ent.firmanteNombre.trim().length < 3) e.firmanteNombre = 'Indica quién firma los certificados.';
  if (ent.firmanteCargo.trim().length < 3) e.firmanteCargo = 'Indica el cargo de la persona firmante.';
  return e;
}

export function hayErrores(e: Errores): boolean {
  return Object.keys(e).length > 0;
}
