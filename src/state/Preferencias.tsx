// Preferencias de accesibilidad persistidas en el dispositivo · REQ-15
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export interface Preferencias {
  altoContraste: boolean;
  lecturaFacil: boolean;
  reducirMovimiento: boolean;
  textoGrande: boolean;
}

const CLAVE = 'vidaunica:preferencias';
const POR_DEFECTO: Preferencias = { altoContraste: false, lecturaFacil: false, reducirMovimiento: false, textoGrande: false };

interface ValorPreferencias {
  prefs: Preferencias;
  alternar: (clave: keyof Preferencias) => void;
  restablecer: () => void;
}

const Contexto = createContext<ValorPreferencias | null>(null);

function cargar(): Preferencias {
  try {
    const bruto = localStorage.getItem(CLAVE);
    const sistemaReduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const base = { ...POR_DEFECTO, reducirMovimiento: !!sistemaReduce };
    return bruto ? { ...base, ...(JSON.parse(bruto) as Partial<Preferencias>) } : base;
  } catch {
    return POR_DEFECTO;
  }
}

const CLASES: Record<keyof Preferencias, string> = {
  altoContraste: 'alto-contraste',
  lecturaFacil: 'lectura-facil',
  reducirMovimiento: 'reducir-movimiento',
  textoGrande: 'texto-grande',
};

export function ProveedorPreferencias({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Preferencias>(cargar);

  useEffect(() => {
    const html = document.documentElement;
    (Object.keys(CLASES) as (keyof Preferencias)[]).forEach((k) => html.classList.toggle(CLASES[k], prefs[k]));
    try {
      localStorage.setItem(CLAVE, JSON.stringify(prefs));
    } catch {
      /* sin persistencia */
    }
  }, [prefs]);

  const valor = useMemo<ValorPreferencias>(
    () => ({
      prefs,
      alternar: (k) => setPrefs((p) => ({ ...p, [k]: !p[k] })),
      restablecer: () => setPrefs(POR_DEFECTO),
    }),
    [prefs],
  );
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function usePreferencias(): ValorPreferencias {
  const v = useContext(Contexto);
  if (!v) throw new Error('usePreferencias debe usarse dentro de ProveedorPreferencias');
  return v;
}
