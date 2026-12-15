// Validación oficial de NIF / NIE / CIF · REQ-01.2, REQ-03.2
import type { TipoPersona } from './tipos';

export type TipoDocumento = 'DNI' | 'NIE' | 'CIF';

export interface ResultadoNif {
  valido: boolean;
  tipo?: TipoDocumento;
  normalizado: string;
  error?: string;
}

const LETRAS_DNI = 'TRWAGMYFPDXBNJZSQVHLCKE';
const LETRAS_CONTROL_CIF = 'JABCDEFGHI';
const CIF_SOLO_LETRA = 'PQRSNW';
const CIF_SOLO_NUMERO = 'ABEH';

export function normalizarNif(valor: string): string {
  return valor.toUpperCase().replace(/[\s.-]/g, '');
}

export function letraDni(numero: number): string {
  return LETRAS_DNI[numero % 23];
}

/** Calcula el dígito de control (0-9) de un CIF a partir de sus 7 cifras centrales. */
export function digitoControlCif(siete: string): number {
  let pares = 0;
  let impares = 0;
  for (let i = 0; i < 7; i++) {
    const d = Number(siete[i]);
    if (i % 2 === 1) {
      pares += d;
    } else {
      const doble = d * 2;
      impares += Math.floor(doble / 10) + (doble % 10);
    }
  }
  return (10 - ((pares + impares) % 10)) % 10;
}

export function validarNif(valor: string): ResultadoNif {
  const nif = normalizarNif(valor);
  if (!nif) return { valido: false, normalizado: nif, error: 'Escribe el NIF, NIE o CIF.' };

  if (/^\d{8}[A-Z]$/.test(nif)) {
    const ok = letraDni(Number(nif.slice(0, 8))) === nif[8];
    return ok
      ? { valido: true, tipo: 'DNI', normalizado: nif }
      : { valido: false, tipo: 'DNI', normalizado: nif, error: 'La letra del DNI no es correcta. Revisa el número.' };
  }

  if (/^[XYZ]\d{7}[A-Z]$/.test(nif)) {
    const prefijo = { X: '0', Y: '1', Z: '2' }[nif[0] as 'X' | 'Y' | 'Z'];
    const ok = letraDni(Number(prefijo + nif.slice(1, 8))) === nif[8];
    return ok
      ? { valido: true, tipo: 'NIE', normalizado: nif }
      : { valido: false, tipo: 'NIE', normalizado: nif, error: 'La letra del NIE no es correcta. Revisa el número.' };
  }

  if (/^[ABCDEFGHJNPQRSUVW]\d{7}[0-9A-J]$/.test(nif)) {
    const letra = nif[0];
    const control = nif[8];
    const digito = digitoControlCif(nif.slice(1, 8));
    const esperadoNumero = String(digito);
    const esperadoLetra = LETRAS_CONTROL_CIF[digito];
    let ok: boolean;
    if (CIF_SOLO_LETRA.includes(letra)) ok = control === esperadoLetra;
    else if (CIF_SOLO_NUMERO.includes(letra)) ok = control === esperadoNumero;
    else ok = control === esperadoNumero || control === esperadoLetra;
    return ok
      ? { valido: true, tipo: 'CIF', normalizado: nif }
      : { valido: false, tipo: 'CIF', normalizado: nif, error: 'El dígito de control del CIF no es correcto.' };
  }

  return {
    valido: false,
    normalizado: nif,
    error: 'El formato no es válido. Ejemplos: 00000001R (DNI), X0000000T (NIE) o B99999997 (CIF).',
  };
}

/** Valida además que el tipo de documento corresponda al tipo de persona. */
export function validarNifSegunPersona(valor: string, tipo: TipoPersona): ResultadoNif {
  const r = validarNif(valor);
  if (!r.valido) return r;
  if (tipo === 'fisica' && r.tipo === 'CIF') {
    return { ...r, valido: false, error: 'Una persona física debe identificarse con DNI o NIE.' };
  }
  if (tipo === 'juridica' && r.tipo !== 'CIF') {
    return { ...r, valido: false, error: 'Una entidad o empresa debe identificarse con su CIF.' };
  }
  return r;
}

export function tipoPersonaDeNif(nif: string): TipoPersona {
  return validarNif(nif).tipo === 'CIF' ? 'juridica' : 'fisica';
}
