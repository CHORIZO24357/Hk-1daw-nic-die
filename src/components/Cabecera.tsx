// Cabecera con marca y navegación principal adaptable · REQ-06.1, REQ-14.6, REQ-16
import { useEffect, useRef, useState } from 'react';
import { Enlace, useRuta } from '../router';
import { useApp } from '../state/AppContext';
import { useSesion } from '../state/Sesion';
import { Logo } from './Logo';

const ENLACES = [
  { a: '/', texto: 'Inicio' },
  { a: '/donar', texto: 'Quiero donar' },
  { a: '/simulador', texto: 'Simulador IRPF' },
  { a: '/impacto', texto: 'Impacto' },
  { a: '/mis-datos', texto: 'Mis datos' },
];

export function Cabecera() {
  const { estado } = useApp();
  const { donanteId } = useSesion();
  const ruta = useRuta();
  const [abierto, setAbierto] = useState(false);
  const boton = useRef<HTMLButtonElement>(null);

  useEffect(() => setAbierto(false), [ruta]);

  useEffect(() => {
    if (!abierto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAbierto(false);
        boton.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [abierto]);

  const actual = (a: string) => (a === '/' ? ruta === '/' : ruta === a || ruta.startsWith(`${a}/`));
  const donante = estado.donantes.find((d) => d.id === donanteId);

  return (
    <header className="cabecera no-imprimir">
      <div className="contenedor cabecera__interior">
        <Enlace a="/" className="marca">
          <Logo entidad={estado.entidad} tamano={52} />
          <span className="marca__texto">
            <span className="marca__nombre">{estado.entidad.marca}</span>
            <span className="marca__lema">Donaciones con certificado fiscal</span>
          </span>
        </Enlace>
        <button
          ref={boton}
          type="button"
          className="boton boton--secundario cabecera__menu"
          aria-expanded={abierto}
          aria-controls="navegacion-principal"
          onClick={() => setAbierto((v) => !v)}
        >
          <span aria-hidden="true">☰ </span>Menú
        </button>
        <nav id="navegacion-principal" aria-label="Principal" className={`nav ${abierto ? 'nav--abierta' : ''}`}>
          <ul className="nav__lista">
            {ENLACES.map((e) => (
              <li key={e.a}>
                <Enlace a={e.a} className="nav__enlace" aria-current={actual(e.a) ? 'page' : undefined}>
                  {e.texto}
                </Enlace>
              </li>
            ))}
            <li>
              <Enlace a="/gestion" className="nav__enlace nav__enlace--gestion" aria-current={actual('/gestion') ? 'page' : undefined}>
                <span aria-hidden="true">🔒 </span>Gestión Vida Única
              </Enlace>
            </li>
          </ul>
        </nav>
      </div>
      {donante && !donante.anonimizado && (
        <p className="contenedor cabecera__sesion">
          Has entrado como <strong>{donante.nombre}</strong>.
        </p>
      )}
    </header>
  );
}
