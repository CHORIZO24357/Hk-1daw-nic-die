// Logotipo oficial de Vida Única (public/logo-vida-unica.png) o el subido en la ficha · REQ-01.6, REQ-14.5
import { useState } from 'react';
import type { Entidad } from '../domain/tipos';

/** Ruta relativa compatible con `base: './'` (GitHub Pages). */
export const RUTA_LOGO_OFICIAL = `${import.meta.env.BASE_URL}logo-vida-unica.png`;
export const ALT_LOGO_OFICIAL = 'Logotipo de Vida Única: manos protegiendo un corazón con las iniciales VU';

interface Props {
  entidad: Pick<Entidad, 'logoDataUrl' | 'logoAlt' | 'marca'>;
  tamano?: number;
  /** Si el nombre de la marca aparece al lado, el logo puede ser decorativo para no repetirlo. */
  decorativo?: boolean;
}

export function Logo({ entidad, tamano = 48, decorativo = false }: Props) {
  const [fallo, setFallo] = useState(false);
  const src = entidad.logoDataUrl ?? RUTA_LOGO_OFICIAL;
  const alt = decorativo ? '' : entidad.logoAlt || ALT_LOGO_OFICIAL;

  if (fallo) {
    // Si la imagen no carga, se muestran las iniciales: nunca queda un hueco roto.
    return (
      <span className="logo logo--texto" style={{ width: tamano, height: tamano }} role={decorativo ? undefined : 'img'} aria-label={decorativo ? undefined : alt} aria-hidden={decorativo || undefined}>
        {entidad.marca
          .split(/\s+/)
          .map((p) => p.charAt(0))
          .join('')
          .slice(0, 2)
          .toUpperCase()}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={tamano}
      height={tamano}
      className="logo logo--imagen"
      decoding="async"
      onError={() => setFallo(true)}
    />
  );
}
