// Enrutado por hash, compatible con GitHub Pages · REQ-22
import { useSyncExternalStore, type AnchorHTMLAttributes, type ReactNode } from 'react';

function suscribir(cb: () => void): () => void {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
}

function ruta(): string {
  const h = window.location.hash.replace(/^#/, '');
  return h.startsWith('/') ? h.split('?')[0] : '/';
}

/** Devuelve la ruta actual, p. ej. "/gestion/donantes". */
export function useRuta(): string {
  return useSyncExternalStore(suscribir, ruta, () => '/');
}

export function segmentos(r: string): string[] {
  return r.split('/').filter(Boolean).map(decodeURIComponent);
}

export function navegar(destino: string): void {
  window.location.hash = `#${destino}`;
}

export function href(destino: string): string {
  return `#${destino}`;
}

interface PropsEnlace extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  a: string;
  children: ReactNode;
}

export function Enlace({ a, children, ...resto }: PropsEnlace) {
  return (
    <a href={href(a)} {...resto}>
      {children}
    </a>
  );
}
