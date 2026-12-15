// Barra de accesibilidad plegable · REQ-15
import { useEffect, useRef, useState } from 'react';
import { detener, leer, pausar, reanudar, textoDePantalla, vozDisponible, type EstadoVoz } from '../services/voz';
import { useRuta } from '../router';
import { usePreferencias, type Preferencias } from '../state/Preferencias';

const OPCIONES: { clave: keyof Preferencias; texto: string; descripcion: string; icono: string }[] = [
  { clave: 'altoContraste', texto: 'Alto contraste', descripcion: 'Negro, blanco y amarillo', icono: '◐' },
  { clave: 'lecturaFacil', texto: 'Lectura fácil', descripcion: 'Letra grande y textos sencillos', icono: 'Aa' },
  { clave: 'reducirMovimiento', texto: 'Reducir movimiento', descripcion: 'Sin animaciones', icono: '⏸' },
  { clave: 'textoGrande', texto: 'Texto más grande', descripcion: 'Aumenta el tamaño un 25 %', icono: 'A+' },
];

export function BarraAccesibilidad() {
  const { prefs, alternar, restablecer } = usePreferencias();
  const [abierta, setAbierta] = useState(false);
  const [voz, setVoz] = useState<EstadoVoz>('parado');
  const boton = useRef<HTMLButtonElement>(null);
  const ruta = useRuta();
  const hayVoz = vozDisponible();

  // Detener la lectura al cambiar de pantalla.
  useEffect(() => {
    detener();
    setVoz('parado');
  }, [ruta]);

  useEffect(() => {
    if (!abierta) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) {
        setAbierta(false);
        boton.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [abierta]);

  const leerPantalla = () => {
    setVoz('leyendo');
    leer(textoDePantalla(), () => setVoz('parado'));
  };

  return (
    <section className="barra-a11y no-imprimir" aria-label="Opciones de accesibilidad">
      <div className="contenedor barra-a11y__interior">
        <button
          ref={boton}
          type="button"
          className="boton boton--barra"
          aria-expanded={abierta}
          aria-controls="panel-accesibilidad"
          onClick={() => setAbierta((v) => !v)}
        >
          <span aria-hidden="true">♿ </span>Accesibilidad
          <span aria-hidden="true" className="barra-a11y__flecha">{abierta ? '▲' : '▼'}</span>
        </button>

        {hayVoz && (
          <div className="barra-a11y__voz" role="group" aria-label="Lectura en voz alta">
            <button type="button" className="boton boton--barra" onClick={leerPantalla}>
              <span aria-hidden="true">🔊 </span>Leer
            </button>
            <button
              type="button"
              className="boton boton--barra"
              aria-disabled={voz === 'parado'}
              onClick={() => {
                if (voz === 'parado') return;
                if (voz === 'pausado') {
                  reanudar();
                  setVoz('leyendo');
                } else {
                  pausar();
                  setVoz('pausado');
                }
              }}
            >
              <span aria-hidden="true">{voz === 'pausado' ? '▶ ' : '⏸ '}</span>
              {voz === 'pausado' ? 'Reanudar' : 'Pausar'}
            </button>
            <button
              type="button"
              className="boton boton--barra"
              aria-disabled={voz === 'parado'}
              onClick={() => {
                if (voz === 'parado') return;
                detener();
                setVoz('parado');
              }}
            >
              <span aria-hidden="true">⏹ </span>Detener
            </button>
          </div>
        )}
      </div>

      <div id="panel-accesibilidad" className="barra-a11y__panel" hidden={!abierta}>
        <div className="contenedor">
          <p className="barra-a11y__titulo">Ajusta la página a tus necesidades</p>
          <ul className="barra-a11y__opciones">
            {OPCIONES.map((o) => (
              <li key={o.clave}>
                <button type="button" className="interruptor" aria-pressed={prefs[o.clave]} onClick={() => alternar(o.clave)}>
                  <span className="interruptor__icono" aria-hidden="true">{o.icono}</span>
                  <span className="interruptor__texto">
                    <span className="interruptor__nombre">{o.texto}</span>
                    <span className="interruptor__descripcion">{o.descripcion}</span>
                  </span>
                  <span className="interruptor__estado" aria-hidden="true">{prefs[o.clave] ? 'Activado' : 'Desactivado'}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="acciones">
            <button type="button" className="boton boton--secundario" onClick={restablecer}>Restablecer ajustes</button>
            <button
              type="button"
              className="boton boton--secundario"
              onClick={() => {
                setAbierta(false);
                boton.current?.focus();
              }}
            >
              Cerrar panel
            </button>
          </div>
          <p className="nota">
            {hayVoz
              ? 'La lectura en voz alta usa la voz en español de tu navegador. Si hay un certificado en pantalla, se lee el certificado.'
              : 'Tu navegador no permite la lectura en voz alta. Puedes usar el lector de pantalla de tu dispositivo.'}{' '}
            Atajo: pulsa <kbd>Escape</kbd> para cerrar este panel.
          </p>
        </div>
      </div>
    </section>
  );
}
