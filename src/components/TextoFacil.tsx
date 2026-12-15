// Alterna entre el texto normal y su versión en lectura fácil · REQ-15.3
import type { ReactNode } from 'react';
import { usePreferencias } from '../state/Preferencias';

export function TextoFacil({ children, facil }: { children: ReactNode; facil: ReactNode }) {
  const { prefs } = usePreferencias();
  return <>{prefs.lecturaFacil ? facil : children}</>;
}
