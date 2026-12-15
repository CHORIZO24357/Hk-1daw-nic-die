// Contenedor de pantalla: título del documento, h1 enfocable y foco al navegar · REQ-14.1, REQ-14.9
import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { useApp } from '../state/AppContext';

let ultimaClaveEnfocada: string | null = null;

/** Fija `document.title` y, al llegar desde otra pantalla, mueve el foco al h1. */
export function useEnfoqueTitulo(titulo: string): RefObject<HTMLHeadingElement> {
  const h1 = useRef<HTMLHeadingElement>(null);
  const marca = useApp().estado.entidad.marca;

  useEffect(() => {
    document.title = `${titulo} · ${marca}`;
  }, [titulo, marca]);

  useEffect(() => {
    const clave = `${window.location.hash}|${titulo}`;
    // En la carga inicial no se roba el foco: el enlace «Saltar al contenido» sigue siendo lo primero.
    if (ultimaClaveEnfocada !== null && ultimaClaveEnfocada !== clave) {
      h1.current?.focus();
      window.scrollTo({ top: 0 });
    }
    ultimaClaveEnfocada = clave;
  }, [titulo]);

  return h1;
}

interface Props {
  titulo: string;
  entradilla?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Pagina({ titulo, entradilla, children, className }: Props) {
  const h1 = useEnfoqueTitulo(titulo);
  return (
    <div className={`pagina ${className ?? ''}`}>
      <h1 ref={h1} tabIndex={-1} className="pagina__titulo">{titulo}</h1>
      {entradilla && <div className="pagina__entradilla">{entradilla}</div>}
      {children}
    </div>
  );
}
