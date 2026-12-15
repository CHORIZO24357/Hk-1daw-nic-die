// Restaurar el dataset sintético durante la demo · REQ-21.3
import { useState } from 'react';
import { useApp } from '../state/AppContext';
import { useAvisos } from '../state/Avisos';
import { useSesion } from '../state/Sesion';
import { Dialogo } from './Dialogo';

export function BotonRestaurarDemo({ clase = 'boton boton--secundario' }: { clase?: string }) {
  const { restaurarDemo } = useApp();
  const { cerrarSesionDonante } = useSesion();
  const { anunciar } = useAvisos();
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button type="button" className={clase} onClick={() => setAbierto(true)}>
        <span aria-hidden="true">↺ </span>Restaurar datos de demo
      </button>
      <Dialogo
        abierto={abierto}
        titulo="¿Restaurar los datos de demostración?"
        textoConfirmar="Sí, restaurar"
        peligro
        onCerrar={() => setAbierto(false)}
        onConfirmar={() => {
          restaurarDemo();
          cerrarSesionDonante();
          anunciar('Se han restaurado los datos ficticios de la demo.');
        }}
      >
        <p>Se borrarán los cambios hechos en este navegador y se cargarán de nuevo la ficha de Vida Única, 7 donantes ficticios y sus donaciones.</p>
        <p>Las preferencias de accesibilidad se mantienen.</p>
      </Dialogo>
    </>
  );
}
