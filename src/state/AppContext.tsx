// Estado global persistido en localStorage · REQ-21
import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import type { EstadoApp } from '../domain/tipos';
import { cargarEstado, datosDemo, guardarEstado, type OrigenCarga } from '../services/almacenamiento';
import { reducer, type Accion } from './reducer';

interface ValorApp {
  estado: EstadoApp;
  despachar: (a: Accion) => void;
  /** Devuelve siempre el estado más reciente (útil en manejadores asíncronos). */
  estadoActual: () => EstadoApp;
  restaurarDemo: () => void;
  origenCarga: OrigenCarga;
}

const Contexto = createContext<ValorApp | null>(null);

export function ProveedorApp({ children }: { children: ReactNode }) {
  const [inicial] = useState(cargarEstado);
  const [estado, despachar] = useReducer(reducer, inicial.estado);
  const ref = useRef(estado);
  ref.current = estado;

  useEffect(() => {
    guardarEstado(estado);
  }, [estado]);

  const valor = useMemo<ValorApp>(
    () => ({
      estado,
      despachar,
      estadoActual: () => ref.current,
      restaurarDemo: () => despachar({ tipo: 'restaurar', estado: datosDemo() }),
      origenCarga: inicial.origen,
    }),
    [estado, inicial.origen],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useApp(): ValorApp {
  const v = useContext(Contexto);
  if (!v) throw new Error('useApp debe usarse dentro de ProveedorApp');
  return v;
}
