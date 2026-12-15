// Sesión de la persona donante y del panel de gestión (sessionStorage) · REQ-06, REQ-07.3, REQ-20
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

const CLAVE_DONANTE = 'vidaunica:sesion:donante';
const CLAVE_GESTION = 'vidaunica:sesion:gestion';

interface ValorSesion {
  donanteId: string | null;
  identificarDonante: (id: string) => void;
  cerrarSesionDonante: () => void;
  gestionDesbloqueada: boolean;
  desbloquearGestion: () => void;
  bloquearGestion: () => void;
}

const Contexto = createContext<ValorSesion | null>(null);

function leer(clave: string): string | null {
  try {
    return sessionStorage.getItem(clave);
  } catch {
    return null;
  }
}

function escribir(clave: string, valor: string | null): void {
  try {
    if (valor === null) sessionStorage.removeItem(clave);
    else sessionStorage.setItem(clave, valor);
  } catch {
    /* sin almacenamiento de sesión: se mantiene en memoria */
  }
}

export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [donanteId, setDonanteId] = useState<string | null>(() => leer(CLAVE_DONANTE));
  const [gestion, setGestion] = useState<boolean>(() => leer(CLAVE_GESTION) === '1');

  const identificarDonante = useCallback((id: string) => {
    escribir(CLAVE_DONANTE, id);
    setDonanteId(id);
  }, []);
  const cerrarSesionDonante = useCallback(() => {
    escribir(CLAVE_DONANTE, null);
    setDonanteId(null);
  }, []);
  const desbloquearGestion = useCallback(() => {
    escribir(CLAVE_GESTION, '1');
    setGestion(true);
  }, []);
  const bloquearGestion = useCallback(() => {
    escribir(CLAVE_GESTION, null);
    setGestion(false);
  }, []);

  const valor = useMemo(
    () => ({ donanteId, identificarDonante, cerrarSesionDonante, gestionDesbloqueada: gestion, desbloquearGestion, bloquearGestion }),
    [donanteId, gestion, identificarDonante, cerrarSesionDonante, desbloquearGestion, bloquearGestion],
  );
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useSesion(): ValorSesion {
  const v = useContext(Contexto);
  if (!v) throw new Error('useSesion debe usarse dentro de ProveedorSesion');
  return v;
}
