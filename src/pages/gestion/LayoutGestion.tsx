// Navegación secundaria del panel de gestión · REQ-06.1
import type { ReactNode } from 'react';
import { BotonRestaurarDemo } from '../../components/BotonRestaurarDemo';
import { Enlace, navegar, useRuta } from '../../router';
import { useAvisos } from '../../state/Avisos';
import { useSesion } from '../../state/Sesion';

const SECCIONES = [
  { a: '/gestion', texto: 'Cuadro de mando' },
  { a: '/gestion/entidad', texto: 'Ficha de la entidad' },
  { a: '/gestion/donantes', texto: 'Donantes' },
  { a: '/gestion/donaciones', texto: 'Donaciones' },
  { a: '/gestion/certificados', texto: 'Certificados' },
  { a: '/gestion/modelo-182', texto: 'Modelo 182' },
  { a: '/gestion/simulador', texto: 'Simulador IRPF' },
];

export function LayoutGestion({ children }: { children: ReactNode }) {
  const ruta = useRuta();
  const { bloquearGestion } = useSesion();
  const { anunciar } = useAvisos();
  const actual = (a: string) => (a === '/gestion' ? ruta === '/gestion' : ruta === a || ruta.startsWith(`${a}/`));

  return (
    <div className="gestion">
      <div className="gestion__barra no-imprimir">
        <nav aria-label="Gestión de Vida Única" className="subnav">
          <ul className="subnav__lista">
            {SECCIONES.map((s) => (
              <li key={s.a}>
                <Enlace a={s.a} className="subnav__enlace" aria-current={actual(s.a) ? 'page' : undefined}>{s.texto}</Enlace>
              </li>
            ))}
          </ul>
        </nav>
        <div className="acciones gestion__herramientas">
          <BotonRestaurarDemo />
          <button
            type="button"
            className="boton boton--secundario"
            onClick={() => {
              bloquearGestion();
              anunciar('Has salido del panel de gestión.', 'info');
              navegar('/');
            }}
          >
            Cerrar sesión de gestión
          </button>
        </div>
      </div>
      {children}
    </div>
  );
}
