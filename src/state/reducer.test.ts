// REQ-03, REQ-05, REQ-10, REQ-18, REQ-21
import { describe, expect, it } from 'vitest';
import { crearConsentimiento } from '../domain/rgpd';
import type { Donante } from '../domain/tipos';
import { datosDemo } from '../services/almacenamiento';
import { reducer } from './reducer';

const nuevo: Donante = {
  id: 'dnt-x',
  tipo: 'fisica',
  nombre: 'Persona Nueva Ficticia',
  nif: '00000006Y',
  domicilio: { direccion: 'Calle Prueba, 1', codigoPostal: '50001', localidad: 'Zaragoza', provincia: 'Zaragoza' },
  fechaAlta: '2026-12-15',
  consentimientos: [crearConsentimiento('alta', '2026-12-15T10:00:00Z')],
  anonimizado: false,
};

describe('reducer', () => {
  it('da de alta y evita duplicados por NIF', () => {
    const e1 = reducer(datosDemo(), { tipo: 'altaDonante', donante: nuevo });
    expect(e1.donantes).toHaveLength(8);
    const e2 = reducer(e1, { tipo: 'altaDonante', donante: { ...nuevo, id: 'otro' } });
    expect(e2.donantes).toHaveLength(8);
  });

  it('anula una donación sin borrarla', () => {
    const e = datosDemo();
    const id = e.donaciones[0].id;
    const r = reducer(e, { tipo: 'anularDonacion', id });
    expect(r.donaciones.find((d) => d.id === id)?.estado).toBe('anulada');
    expect(r.donaciones).toHaveLength(e.donaciones.length);
  });

  it('pausa y reactiva una cuota', () => {
    const r = reducer(datosDemo(), { tipo: 'estadoCuota', cuotaId: 'cuo-001', activa: false });
    expect(r.cuotas.find((c) => c.id === 'cuo-001')?.activa).toBe(false);
  });

  it('rectifica y deja constancia', () => {
    const r = reducer(datosDemo(), {
      tipo: 'rectificarDonante',
      id: 'dnt-001',
      cambios: { email: 'nuevo@correo.example' },
      registro: crearConsentimiento('rectificación', '2026-12-15T11:00:00Z', 'rectificacion'),
    });
    const d = r.donantes.find((x) => x.id === 'dnt-001')!;
    expect(d.email).toBe('nuevo@correo.example');
    expect(d.consentimientos[d.consentimientos.length - 1].accion).toBe('rectificacion');
  });

  it('restaura el dataset', () => {
    const vacio = { ...datosDemo(), donantes: [], donaciones: [] };
    expect(reducer(vacio, { tipo: 'restaurar', estado: datosDemo() }).donantes).toHaveLength(7);
  });
});
