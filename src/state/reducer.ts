// Reducer puro del estado de la aplicación · REQ-01, REQ-03, REQ-05, REQ-10, REQ-18, REQ-20, REQ-21
import { anonimizarDonante, eliminarDonante } from '../domain/rgpd';
import type { CuotaPeriodica, Donacion, Donante, Entidad, EstadoApp, RegistroConsentimiento, Seguridad } from '../domain/tipos';

export type Accion =
  | { tipo: 'restaurar'; estado: EstadoApp }
  | { tipo: 'actualizarEntidad'; entidad: Entidad }
  | { tipo: 'altaDonante'; donante: Donante }
  | { tipo: 'rectificarDonante'; id: string; cambios: Partial<Pick<Donante, 'email' | 'domicilio' | 'nombre'>>; registro: RegistroConsentimiento }
  | { tipo: 'registrarDonacion'; donacion: Donacion; cuota?: CuotaPeriodica }
  | { tipo: 'anularDonacion'; id: string }
  | { tipo: 'aplicarCuota'; donacion: Donacion; cuota: CuotaPeriodica }
  | { tipo: 'estadoCuota'; cuotaId: string; activa: boolean }
  | { tipo: 'anonimizarDonante'; id: string; fechaISO: string }
  | { tipo: 'eliminarDonante'; id: string }
  | { tipo: 'seguridad'; seguridad: Seguridad };

export function reducer(estado: EstadoApp, accion: Accion): EstadoApp {
  switch (accion.tipo) {
    case 'restaurar':
      return accion.estado;
    case 'actualizarEntidad':
      return { ...estado, entidad: accion.entidad };
    case 'altaDonante':
      if (estado.donantes.some((d) => d.nif && d.nif === accion.donante.nif)) return estado;
      return { ...estado, donantes: [...estado.donantes, accion.donante] };
    case 'rectificarDonante':
      return {
        ...estado,
        donantes: estado.donantes.map((d) =>
          d.id === accion.id ? { ...d, ...accion.cambios, consentimientos: [...d.consentimientos, accion.registro] } : d,
        ),
      };
    case 'registrarDonacion':
      return {
        ...estado,
        donaciones: [...estado.donaciones, accion.donacion],
        cuotas: accion.cuota ? [...estado.cuotas, accion.cuota] : estado.cuotas,
      };
    case 'anularDonacion':
      return { ...estado, donaciones: estado.donaciones.map((d) => (d.id === accion.id ? { ...d, estado: 'anulada' } : d)) };
    case 'aplicarCuota':
      return {
        ...estado,
        donaciones: [...estado.donaciones, accion.donacion],
        cuotas: estado.cuotas.map((c) => (c.id === accion.cuota.id ? accion.cuota : c)),
      };
    case 'estadoCuota':
      return { ...estado, cuotas: estado.cuotas.map((c) => (c.id === accion.cuotaId ? { ...c, activa: accion.activa } : c)) };
    case 'anonimizarDonante':
      return anonimizarDonante(estado, accion.id, accion.fechaISO);
    case 'eliminarDonante':
      return eliminarDonante(estado, accion.id);
    case 'seguridad':
      return { ...estado, seguridad: accion.seguridad };
    default:
      return estado;
  }
}
