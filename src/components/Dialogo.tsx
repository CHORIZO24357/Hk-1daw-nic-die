// Diálogo de confirmación con <dialog> nativo (Escape y foco atrapado) · REQ-14.2, REQ-18.4
import { useEffect, useId, useRef, type ReactNode } from 'react';

interface Props {
  abierto: boolean;
  titulo: string;
  children: ReactNode;
  textoConfirmar: string;
  textoCancelar?: string;
  peligro?: boolean;
  onConfirmar: () => void;
  onCerrar: () => void;
}

export function Dialogo({ abierto, titulo, children, textoConfirmar, textoCancelar = 'Cancelar', peligro = false, onConfirmar, onCerrar }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const previo = useRef<HTMLElement | null>(null);
  const id = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierto && !d.open) {
      previo.current = document.activeElement as HTMLElement | null;
      if (typeof d.showModal === 'function') d.showModal();
      else d.setAttribute('open', '');
    } else if (!abierto && d.open) {
      d.close();
    }
  }, [abierto]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const alCerrar = () => {
      onCerrar();
      previo.current?.focus?.();
    };
    d.addEventListener('close', alCerrar);
    return () => d.removeEventListener('close', alCerrar);
  }, [onCerrar]);

  return (
    <dialog ref={ref} className="dialogo" aria-labelledby={`${id}-t`} aria-describedby={`${id}-d`}>
      <h2 id={`${id}-t`} className="dialogo__titulo">{titulo}</h2>
      <div id={`${id}-d`} className="dialogo__cuerpo">{children}</div>
      <div className="acciones">
        <button type="button" className="boton boton--secundario" onClick={() => ref.current?.close()} autoFocus>
          {textoCancelar}
        </button>
        <button
          type="button"
          className={`boton ${peligro ? 'boton--peligro' : 'boton--primario'}`}
          onClick={() => {
            onConfirmar();
            ref.current?.close();
          }}
        >
          {textoConfirmar}
        </button>
      </div>
      <p className="dialogo__ayuda">Pulsa <kbd>Escape</kbd> para cerrar sin cambios.</p>
    </dialog>
  );
}
