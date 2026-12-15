// NIF oculto parcialmente con botón explícito para mostrarlo · REQ-19
import { useState } from 'react';
import { enmascararNif } from '../domain/rgpd';

export function NifEnmascarado({ nif, nombre }: { nif: string; nombre: string }) {
  const [visible, setVisible] = useState(false);
  if (!nif) return <span className="nif">—</span>;
  return (
    <span className="nif-enmascarado">
      <span className="nif">
        {visible ? (
          nif
        ) : (
          <>
            <span aria-hidden="true">{enmascararNif(nif)}</span>
            <span className="solo-lectores">NIF oculto, cifras centrales {nif.slice(4, 8).split('').join(' ')}</span>
          </>
        )}
      </span>
      <button
        type="button"
        className="boton boton--mini"
        aria-pressed={visible}
        onClick={() => setVisible((v) => !v)}
      >
        {visible ? 'Ocultar' : 'Mostrar'}
        <span className="solo-lectores"> NIF de {nombre}</span>
      </button>
    </span>
  );
}
