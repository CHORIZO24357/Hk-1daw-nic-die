// Identificación ligera de la persona donante (NIF + código postal) · REQ-06.2, REQ-06.3, REQ-18.1
import { useRef, useState, type FormEvent } from 'react';
import { normalizarNif } from '../domain/nif';
import type { Donante } from '../domain/tipos';
import { useApp } from '../state/AppContext';
import { useSesion } from '../state/Sesion';
import { CampoTexto, ResumenErrores } from './Campos';

export function Identificacion({ onIdentificado, prefijo = 'id-' }: { onIdentificado?: (d: Donante) => void; prefijo?: string }) {
  const { estado } = useApp();
  const { identificarDonante } = useSesion();
  const [nif, setNif] = useState('');
  const [cp, setCp] = useState('');
  const [errores, setErrores] = useState<Record<string, string>>({});
  const resumen = useRef<HTMLDivElement>(null);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!nif.trim()) errs.nif = 'Escribe tu NIF, NIE o CIF.';
    if (!/^\d{5}$/.test(cp.trim())) errs.cp = 'Escribe el código postal de tu domicilio fiscal (5 cifras).';
    if (!Object.keys(errs).length) {
      const n = normalizarNif(nif);
      const d = estado.donantes.find((x) => !x.anonimizado && x.nif === n && x.domicilio.codigoPostal === cp.trim());
      if (d) {
        identificarDonante(d.id);
        onIdentificado?.(d);
        return;
      }
      // REQ-06.3 · mensaje genérico: no revela si el NIF existe.
      errs.nif = 'No encontramos ninguna persona donante con ese NIF y código postal. Revisa los datos o regístrate.';
    }
    setErrores(errs);
    resumen.current?.focus();
  };

  return (
    <form onSubmit={enviar} noValidate className="formulario pila">
      <ResumenErrores errores={errores} etiquetas={{ nif: 'NIF', cp: 'Código postal' }} refResumen={resumen} prefijo={prefijo} />
      <div className="rejilla rejilla--2">
        <CampoTexto id={`${prefijo}nif`} etiqueta="NIF, NIE o CIF" valor={nif} onCambio={setNif} requerido autoComplete="off" spellCheck={false} maxLength={12} error={errores.nif} />
        <CampoTexto id={`${prefijo}cp`} etiqueta="Código postal de tu domicilio fiscal" valor={cp} onCambio={setCp} requerido inputMode="numeric" autoComplete="postal-code" maxLength={5} error={errores.cp} />
      </div>
      <p className="aviso-demo">
        <span aria-hidden="true">ℹ </span>
        <strong>Para la demo:</strong> prueba con <code>00000001R</code> y <code>50001</code>, o <code>00000004G</code> y <code>41001</code>.
      </p>
      <div className="acciones">
        <button type="submit" className="boton boton--primario">Entrar</button>
      </div>
    </form>
  );
}
