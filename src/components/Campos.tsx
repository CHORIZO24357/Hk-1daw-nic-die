// Controles de formulario accesibles con etiqueta, ayuda y error asociados · REQ-14.4, REQ-14.7
import type { InputHTMLAttributes, ReactNode, RefObject } from 'react';

function describedBy(id: string, ayuda?: ReactNode, error?: string): string | undefined {
  const ids = [ayuda ? `${id}-ayuda` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ');
  return ids || undefined;
}

function Ayuda({ id, ayuda }: { id: string; ayuda?: ReactNode }) {
  return ayuda ? <p id={`${id}-ayuda`} className="campo__ayuda">{ayuda}</p> : null;
}

function MensajeError({ id, error }: { id: string; error?: string }) {
  return error ? (
    <p id={`${id}-error`} className="campo__error">
      <span aria-hidden="true">⚠ </span>
      {error}
    </p>
  ) : null;
}

function Etiqueta({ id, etiqueta, requerido }: { id: string; etiqueta: ReactNode; requerido?: boolean }) {
  return (
    <label htmlFor={id} className="campo__etiqueta">
      {etiqueta}
      {requerido ? <span className="obligatorio"> (obligatorio)</span> : <span className="opcional"> (opcional)</span>}
    </label>
  );
}

interface PropsTexto extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value' | 'id'> {
  id: string;
  etiqueta: ReactNode;
  valor: string;
  onCambio: (v: string) => void;
  error?: string;
  ayuda?: ReactNode;
  requerido?: boolean;
}

export function CampoTexto({ id, etiqueta, valor, onCambio, error, ayuda, requerido = false, type = 'text', className, ...resto }: PropsTexto) {
  return (
    <div className={`campo ${error ? 'campo--error' : ''} ${className ?? ''}`}>
      <Etiqueta id={id} etiqueta={etiqueta} requerido={requerido} />
      <Ayuda id={id} ayuda={ayuda} />
      <input
        id={id}
        name={id}
        type={type}
        value={valor}
        onChange={(e) => onCambio(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, ayuda, error)}
        required={requerido}
        className="campo__control"
        {...resto}
      />
      <MensajeError id={id} error={error} />
    </div>
  );
}

interface PropsArea {
  id: string;
  etiqueta: ReactNode;
  valor: string;
  onCambio: (v: string) => void;
  error?: string;
  ayuda?: ReactNode;
  requerido?: boolean;
  filas?: number;
  maxLength?: number;
}

export function CampoArea({ id, etiqueta, valor, onCambio, error, ayuda, requerido = false, filas = 4, maxLength }: PropsArea) {
  return (
    <div className={`campo ${error ? 'campo--error' : ''}`}>
      <Etiqueta id={id} etiqueta={etiqueta} requerido={requerido} />
      <Ayuda id={id} ayuda={ayuda} />
      <textarea
        id={id}
        name={id}
        rows={filas}
        value={valor}
        maxLength={maxLength}
        onChange={(e) => onCambio(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, ayuda, error)}
        required={requerido}
        className="campo__control"
      />
      <MensajeError id={id} error={error} />
    </div>
  );
}

interface PropsSelect {
  id: string;
  etiqueta: ReactNode;
  valor: string;
  onCambio: (v: string) => void;
  opciones: { valor: string; texto: string }[];
  error?: string;
  ayuda?: ReactNode;
  requerido?: boolean;
  vacio?: string;
}

export function CampoSelect({ id, etiqueta, valor, onCambio, opciones, error, ayuda, requerido = false, vacio }: PropsSelect) {
  return (
    <div className={`campo ${error ? 'campo--error' : ''}`}>
      <Etiqueta id={id} etiqueta={etiqueta} requerido={requerido} />
      <Ayuda id={id} ayuda={ayuda} />
      <select
        id={id}
        name={id}
        value={valor}
        onChange={(e) => onCambio(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, ayuda, error)}
        required={requerido}
        className="campo__control"
      >
        {vacio !== undefined && <option value="">{vacio}</option>}
        {opciones.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.texto}
          </option>
        ))}
      </select>
      <MensajeError id={id} error={error} />
    </div>
  );
}

interface PropsRadio {
  id: string;
  leyenda: ReactNode;
  valor: string;
  onCambio: (v: string) => void;
  opciones: { valor: string; texto: ReactNode }[];
  error?: string;
  ayuda?: ReactNode;
  enLinea?: boolean;
}

export function GrupoRadio({ id, leyenda, valor, onCambio, opciones, error, ayuda, enLinea = false }: PropsRadio) {
  return (
    <fieldset id={id} className={`campo grupo-opciones ${enLinea ? 'grupo-opciones--linea' : ''} ${error ? 'campo--error' : ''}`} aria-describedby={describedBy(id, ayuda, error)}>
      <legend className="campo__etiqueta">{leyenda}</legend>
      <Ayuda id={id} ayuda={ayuda} />
      <div className="grupo-opciones__lista">
        {opciones.map((o) => (
          <label key={o.valor} className="opcion" htmlFor={`${id}-${o.valor}`}>
            <input
              type="radio"
              id={`${id}-${o.valor}`}
              name={id}
              value={o.valor}
              checked={valor === o.valor}
              onChange={() => onCambio(o.valor)}
            />
            <span>{o.texto}</span>
          </label>
        ))}
      </div>
      <MensajeError id={id} error={error} />
    </fieldset>
  );
}

interface PropsCasilla {
  id: string;
  marcada: boolean;
  onCambio: (v: boolean) => void;
  children: ReactNode;
  error?: string;
}

export function Casilla({ id, marcada, onCambio, children, error }: PropsCasilla) {
  return (
    <div className={`campo ${error ? 'campo--error' : ''}`}>
      <label className="opcion opcion--casilla" htmlFor={id}>
        <input
          type="checkbox"
          id={id}
          name={id}
          checked={marcada}
          onChange={(e) => onCambio(e.target.checked)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        <span>{children}</span>
      </label>
      <MensajeError id={id} error={error} />
    </div>
  );
}

export function enfocarCampo(id: string): void {
  const el = document.getElementById(id);
  const destino = el?.matches('input, select, textarea') ? el : el?.querySelector<HTMLElement>('input, select, textarea');
  destino?.focus();
}

/** Resumen de errores anunciado y enfocable; cada error lleva al campo con un botón (no rompe el router por hash). */
export function ResumenErrores({ errores, etiquetas, refResumen, prefijo = '' }: { errores: Record<string, string>; etiquetas: Record<string, string>; refResumen: RefObject<HTMLDivElement>; prefijo?: string }) {
  const claves = Object.keys(errores);
  return (
    <div ref={refResumen} tabIndex={-1} aria-live="polite" className={claves.length ? 'resumen-errores' : 'solo-lectores'}>
      {claves.length > 0 && (
        <>
          <h2 className="resumen-errores__titulo">
            {claves.length === 1 ? 'Hay 1 dato que revisar' : `Hay ${claves.length} datos que revisar`}
          </h2>
          <ul>
            {claves.map((k) => (
              <li key={k}>
                <button
                  type="button"
                  className="boton-enlace"
                  onClick={() => enfocarCampo(prefijo + k)}
                >
                  {etiquetas[k] ?? k}: {errores[k]}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
