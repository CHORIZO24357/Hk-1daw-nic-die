// Registro de donaciones en dinero (persona donante y gestión) · REQ-05, REQ-04, REQ-06.5
import { useRef, useState, type FormEvent } from 'react';
import { deduccionDeDonante } from '../domain/fiscal';
import { anioDe, euros, hoyISO, parsearImporte } from '../domain/formato';
import { generarCodigoCertificado, generarId } from '../domain/ids';
import { sumarPeriodo } from '../domain/periodicas';
import { crearConsentimiento, FINALIDAD_DONACION } from '../domain/rgpd';
import type { CuotaPeriodica, Donacion, FormaPago, Periodicidad } from '../domain/tipos';
import { FORMAS_PAGO, PERIODICIDADES } from '../domain/tipos';
import { hayErrores, validarDonacion, type Errores } from '../domain/validacion';
import { Enlace } from '../router';
import { useApp } from '../state/AppContext';
import { CampoSelect, CampoTexto, Casilla, GrupoRadio, ResumenErrores } from './Campos';
import { InfoProteccionDatos } from './InfoProteccionDatos';
import { TextoFacil } from './TextoFacil';

const IMPORTES_RAPIDOS = [10, 25, 50, 100, 250];

const ETIQUETAS: Record<string, string> = {
  donante: 'Persona donante',
  importe: 'Importe',
  fecha: 'Fecha',
  formaPago: 'Forma de pago',
  modalidad: 'Modalidad',
  periodicidad: 'Periodicidad',
  consentimiento: 'Consentimiento',
};

interface Props {
  modo: 'donante' | 'gestion';
  donanteId?: string;
  onRegistrada: (d: Donacion) => void;
  prefijo?: string;
}

export function FormularioDonacion({ modo, donanteId: fijo, onRegistrada, prefijo = 'don-' }: Props) {
  const { estado, despachar } = useApp();
  const hoy = hoyISO();
  const [donanteId, setDonanteId] = useState(fijo ?? '');
  const [importe, setImporte] = useState(modo === 'donante' ? '50' : '');
  const [fecha, setFecha] = useState(hoy);
  const [formaPago, setFormaPago] = useState<FormaPago>(modo === 'donante' ? 'tarjeta' : 'transferencia');
  const [modalidad, setModalidad] = useState<'puntual' | 'periodica'>('puntual');
  const [periodicidad, setPeriodicidad] = useState<Periodicidad>('mensual');
  const [consentimiento, setConsentimiento] = useState(false);
  const [errores, setErrores] = useState<Errores>({});
  const resumen = useRef<HTMLDivElement>(null);
  const p = (k: string) => `${prefijo}${k}`;

  const importeNum = parsearImporte(importe);
  const vista = donanteId && importeNum > 0 ? deduccionDeDonante(estado, donanteId, anioDe(fecha), importeNum) : null;

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const errs = validarDonacion({ importe, fecha, formaPago, modalidad, periodicidad }, hoy);
    if (!donanteId) errs.donante = 'Elige la persona donante.';
    if (modo === 'donante' && !consentimiento) errs.consentimiento = 'Marca la casilla para poder tramitar tu donación y emitir tu certificado.';
    setErrores(errs);
    if (hayErrores(errs)) {
      resumen.current?.focus();
      return;
    }
    const codigos = new Set(estado.donaciones.map((d) => d.codigoCertificado));
    let cuota: CuotaPeriodica | undefined;
    if (modalidad === 'periodica') {
      cuota = {
        id: generarId('cuo'),
        donanteId,
        importe: importeNum,
        periodicidad,
        formaPago,
        fechaInicio: fecha,
        proximaFecha: sumarPeriodo(fecha, periodicidad),
        activa: true,
      };
    }
    const donacion: Donacion = {
      id: generarId('don'),
      donanteId,
      fecha,
      importe: importeNum,
      formaPago,
      modalidad,
      periodicidad: modalidad === 'periodica' ? periodicidad : undefined,
      cuotaId: cuota?.id,
      estado: 'confirmada',
      codigoCertificado: generarCodigoCertificado(anioDe(fecha), codigos), // REQ-05.5
    };
    if (modo === 'donante') {
      despachar({ tipo: 'rectificarDonante', id: donanteId, cambios: {}, registro: crearConsentimiento(FINALIDAD_DONACION) });
    }
    despachar({ tipo: 'registrarDonacion', donacion, cuota });
    onRegistrada(donacion);
  };

  const donantesActivos = estado.donantes.filter((d) => !d.anonimizado);

  return (
    <form onSubmit={enviar} noValidate className="formulario pila">
      <ResumenErrores errores={errores} etiquetas={ETIQUETAS} refResumen={resumen} prefijo={prefijo} />

      {modo === 'gestion' && !fijo && (
        <CampoSelect
          id={p('donante')}
          etiqueta="Persona donante"
          valor={donanteId}
          onCambio={setDonanteId}
          requerido
          vacio="Elige una persona donante"
          opciones={donantesActivos.map((d) => ({ valor: d.id, texto: d.nombre }))}
          error={errores.donante}
        />
      )}

      <fieldset className="campo">
        <legend className="campo__etiqueta">¿Cuánto quieres donar?</legend>
        <div className="importes-rapidos" role="group" aria-label="Importes sugeridos">
          {IMPORTES_RAPIDOS.map((i) => (
            <button
              key={i}
              type="button"
              className="boton boton--chip"
              aria-pressed={importeNum === i}
              onClick={() => setImporte(String(i))}
            >
              {i} €
            </button>
          ))}
        </div>
        <CampoTexto
          id={p('importe')}
          etiqueta="Importe en euros"
          valor={importe}
          onCambio={setImporte}
          requerido
          inputMode="decimal"
          autoComplete="off"
          ayuda="Puedes usar coma para los céntimos, por ejemplo 25,50."
          error={errores.importe}
        />
      </fieldset>

      {modo === 'gestion' ? (
        <CampoTexto id={p('fecha')} etiqueta="Fecha de la donación" type="date" valor={fecha} onCambio={setFecha} requerido max={hoy} min="2000-01-01" error={errores.fecha} />
      ) : (
        <p className="nota">Fecha de la donación: <strong>hoy</strong>.</p>
      )}

      <GrupoRadio
        id={p('formaPago')}
        leyenda="Forma de pago"
        valor={formaPago}
        onCambio={(v) => setFormaPago(v as FormaPago)}
        error={errores.formaPago}
        opciones={(Object.keys(FORMAS_PAGO) as FormaPago[]).map((f) => ({ valor: f, texto: FORMAS_PAGO[f] }))}
      />

      <GrupoRadio
        id={p('modalidad')}
        leyenda="Tipo de donación"
        valor={modalidad}
        onCambio={(v) => setModalidad(v as 'puntual' | 'periodica')}
        enLinea
        error={errores.modalidad}
        opciones={[
          { valor: 'puntual', texto: 'Puntual (una vez)' },
          { valor: 'periodica', texto: 'Periódica (cuota)' },
        ]}
      />
      {modalidad === 'periodica' && (
        <CampoSelect
          id={p('periodicidad')}
          etiqueta="¿Cada cuánto?"
          valor={periodicidad}
          onCambio={(v) => setPeriodicidad(v as Periodicidad)}
          requerido
          error={errores.periodicidad}
          opciones={(Object.keys(PERIODICIDADES) as Periodicidad[]).map((x) => ({ valor: x, texto: PERIODICIDADES[x] }))}
          ayuda="La primera cuota se registra hoy. Puedes pausarla cuando quieras."
        />
      )}

      {vista && (
        <p className="aviso-info" aria-live="polite">
          <TextoFacil
            facil={<>Hacienda te devolverá unos <strong>{euros(vista.resultado.deduccionTotal)}</strong> de todo lo que donas este año.</>}
          >
            Con esta donación, tu total en {vista.anio} sería {euros(vista.base)}. Deducción estimada:{' '}
            <strong>{euros(vista.resultado.deduccionTotal)}</strong> · coste real: <strong>{euros(vista.resultado.costeNeto)}</strong>
            {vista.recurrente ? ' (incluye el porcentaje incrementado por donante recurrente).' : '.'}
          </TextoFacil>{' '}
          <Enlace a="/simulador">Ver el simulador</Enlace>
        </p>
      )}

      {modo === 'donante' && (
        <>
          <InfoProteccionDatos />
          <Casilla id={p('consentimiento')} marcada={consentimiento} onCambio={setConsentimiento} error={errores.consentimiento}>
            Acepto que {estado.entidad.marca} trate mis datos para tramitar esta donación y emitir su certificado fiscal, según la{' '}
            <Enlace a="/privacidad">Política de privacidad</Enlace>.
          </Casilla>
          <p className="aviso-demo">
            <span aria-hidden="true">ℹ </span>
            <strong>Pago simulado:</strong> es un prototipo, no se realiza ningún cobro real ni se piden datos bancarios.
          </p>
        </>
      )}

      <div className="acciones">
        <button type="submit" className={`boton ${modo === 'donante' ? 'boton--acento' : 'boton--primario'} boton--grande`}>
          {modo === 'donante' ? 'Confirmar mi donación' : 'Registrar donación'}
        </button>
      </div>
    </form>
  );
}
