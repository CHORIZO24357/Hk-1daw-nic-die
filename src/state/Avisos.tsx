// Región única de avisos anunciados por lectores de pantalla · REQ-14.7
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

export type TipoAviso = 'exito' | 'info' | 'error';

interface Aviso {
  id: number;
  texto: string;
  tipo: TipoAviso;
}

interface ValorAvisos {
  anunciar: (texto: string, tipo?: TipoAviso) => void;
}

const Contexto = createContext<ValorAvisos | null>(null);

const ICONOS: Record<TipoAviso, string> = { exito: '✔', info: 'ℹ', error: '⚠' };
const PREFIJOS: Record<TipoAviso, string> = { exito: 'Hecho:', info: 'Información:', error: 'Atención:' };

export function ProveedorAvisos({ children }: { children: ReactNode }) {
  const [aviso, setAviso] = useState<Aviso | null>(null);

  const anunciar = useCallback((texto: string, tipo: TipoAviso = 'exito') => {
    // Se vacía antes para que el lector vuelva a anunciar mensajes repetidos.
    setAviso(null);
    window.setTimeout(() => setAviso({ id: Date.now(), texto, tipo }), 60);
  }, []);

  const valor = useMemo(() => ({ anunciar }), [anunciar]);

  return (
    <Contexto.Provider value={valor}>
      {children}
      <div className="region-avisos no-imprimir" role="status" aria-live="polite" aria-atomic="true">
        {aviso && (
          <div className={`aviso aviso--${aviso.tipo}`} key={aviso.id}>
            <span aria-hidden="true" className="aviso__icono">{ICONOS[aviso.tipo]}</span>
            <p>
              <span className="solo-lectores">{PREFIJOS[aviso.tipo]} </span>
              {aviso.texto}
            </p>
            <button type="button" className="boton boton--icono" onClick={() => setAviso(null)} aria-label="Cerrar aviso">
              <span aria-hidden="true">×</span>
            </button>
          </div>
        )}
      </div>
    </Contexto.Provider>
  );
}

export function useAvisos(): ValorAvisos {
  const v = useContext(Contexto);
  if (!v) throw new Error('useAvisos debe usarse dentro de ProveedorAvisos');
  return v;
}
