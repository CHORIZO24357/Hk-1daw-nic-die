// Persistencia local y datos de demo · REQ-21
import datos from '../../data/datos_sinteticos.json';
import type { EstadoApp } from '../domain/tipos';

export const CLAVE_ESTADO = 'vidaunica:estado:v1';

export type OrigenCarga = 'guardado' | 'demo' | 'recuperado';

/** Copia limpia del dataset sintético (sin metadatos). */
export function datosDemo(): EstadoApp {
  const { _aviso: _ignorado, ...resto } = JSON.parse(JSON.stringify(datos)) as Record<string, unknown>;
  void _ignorado;
  return resto as unknown as EstadoApp;
}

export function esEstadoValido(x: unknown): x is EstadoApp {
  if (!x || typeof x !== 'object') return false;
  const e = x as Partial<EstadoApp>;
  return (
    e.version === 1 &&
    !!e.entidad && typeof e.entidad.nif === 'string' &&
    Array.isArray(e.donantes) &&
    Array.isArray(e.donaciones) &&
    Array.isArray(e.cuotas) &&
    !!e.seguridad && typeof e.seguridad.hashPin === 'string'
  );
}

const ALT_LOGO_ANTERIOR = 'Logotipo de Vida Única: dos manos que sostienen un corazón del que brota una hoja';

/** Datos guardados con el logotipo anterior: se actualiza solo el texto alternativo por defecto. */
export function migrarLogoAlt(estado: EstadoApp): EstadoApp {
  if (estado.entidad.logoDataUrl || estado.entidad.logoAlt !== ALT_LOGO_ANTERIOR) return estado;
  return { ...estado, entidad: { ...estado.entidad, logoAlt: datosDemo().entidad.logoAlt } };
}

function almacen(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function cargarEstado(): { estado: EstadoApp; origen: OrigenCarga } {
  const ls = almacen();
  const bruto = ls?.getItem(CLAVE_ESTADO);
  if (!bruto) {
    const estado = datosDemo();
    guardarEstado(estado);
    return { estado, origen: 'demo' };
  }
  try {
    const parsed: unknown = JSON.parse(bruto);
    if (esEstadoValido(parsed)) return { estado: migrarLogoAlt(parsed), origen: 'guardado' };
  } catch {
    /* datos corruptos: se recupera abajo */
  }
  const estado = datosDemo();
  guardarEstado(estado);
  return { estado, origen: 'recuperado' };
}

export function guardarEstado(estado: EstadoApp): void {
  try {
    almacen()?.setItem(CLAVE_ESTADO, JSON.stringify(estado));
  } catch {
    /* almacenamiento lleno o bloqueado: la app sigue funcionando en memoria */
  }
}
