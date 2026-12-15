// Alta de persona donante con minimización y consentimiento desmarcado · REQ-03, REQ-04
import { useRef, useState, type FormEvent } from 'react';
import { hoyISO } from '../domain/formato';
import { generarId } from '../domain/ids';
import { normalizarNif } from '../domain/nif';
import { LISTA_PROVINCIAS, provinciaDeCodigoPostal } from '../domain/provincias';
import { crearConsentimiento, FINALIDAD_ALTA } from '../domain/rgpd';
import type { Donante, TipoPersona } from '../domain/tipos';
import { hayErrores, validarDonante, type Errores } from '../domain/validacion';
import { Enlace } from '../router';
import { useApp } from '../state/AppContext';
import { CampoSelect, CampoTexto, Casilla, GrupoRadio, ResumenErrores } from './Campos';
import { InfoProteccionDatos } from './InfoProteccionDatos';
import { TextoFacil } from './TextoFacil';

const ETIQUETAS: Record<string, string> = {
  tipo: 'Tipo de donante',
  nombre: 'Nombre',
  nif: 'NIF',
  direccion: 'Dirección',
  codigoPostal: 'Código postal',
  localidad: 'Localidad',
  provincia: 'Provincia',
  email: 'Email',
  consentimiento: 'Consentimiento',
};

interface Props {
  onGuardado: (d: Donante) => void;
  textoBoton?: string;
  prefijo?: string;
}

export function FormularioDonante({ onGuardado, textoBoton = 'Guardar mis datos', prefijo = 'alta-' }: Props) {
  const { estado, despachar } = useApp();
  const [tipo, setTipo] = useState<TipoPersona>('fisica');
  const [nombre, setNombre] = useState('');
  const [nif, setNif] = useState('');
  const [direccion, setDireccion] = useState('');
  const [codigoPostal, setCodigoPostal] = useState('');
  const [localidad, setLocalidad] = useState('');
  const [provincia, setProvincia] = useState('');
  const [email, setEmail] = useState('');
  const [consentimiento, setConsentimiento] = useState(false); // REQ-04.2: desmarcada por defecto
  const [errores, setErrores] = useState<Errores>({});
  const resumen = useRef<HTMLDivElement>(null);

  const alCambiarCp = (cp: string) => {
    setCodigoPostal(cp);
    const prov = provinciaDeCodigoPostal(cp.trim());
    if (prov) setProvincia(prov);
  };

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const datos = { tipo, nombre, nif, domicilio: { direccion, codigoPostal, localidad, provincia }, email, consentimiento };
    const errs = validarDonante(datos, estado.donantes.map((d) => d.nif));
    setErrores(errs);
    if (hayErrores(errs)) {
      resumen.current?.focus();
      return;
    }
    const ahora = new Date().toISOString();
    const donante: Donante = {
      id: generarId('dnt'),
      tipo,
      nombre: nombre.trim().replace(/\s+/g, ' '),
      nif: normalizarNif(nif),
      domicilio: { direccion: direccion.trim(), codigoPostal: codigoPostal.trim(), localidad: localidad.trim(), provincia },
      email: email.trim() || undefined,
      fechaAlta: hoyISO(),
      consentimientos: [crearConsentimiento(FINALIDAD_ALTA, ahora)], // REQ-04.4
      anonimizado: false,
    };
    despachar({ tipo: 'altaDonante', donante });
    onGuardado(donante);
  };

  const p = (k: string) => `${prefijo}${k}`;

  return (
    <form onSubmit={enviar} noValidate className="formulario pila" aria-describedby={p('nota')}>
      <p id={p('nota')} className="nota">
        <TextoFacil facil="Solo pedimos los datos que Hacienda necesita para tu certificado.">
          Solo pedimos los datos que exige la Agencia Tributaria para que puedas deducirte la donación. El email es opcional.
        </TextoFacil>
      </p>
      <ResumenErrores errores={errores} etiquetas={ETIQUETAS} refResumen={resumen} prefijo={prefijo} />

      <GrupoRadio
        id={p('tipo')}
        leyenda="¿Quién dona?"
        valor={tipo}
        onCambio={(v) => setTipo(v as TipoPersona)}
        enLinea
        opciones={[
          { valor: 'fisica', texto: 'Una persona' },
          { valor: 'juridica', texto: 'Una empresa o entidad' },
        ]}
      />
      <div className="rejilla rejilla--2">
        <CampoTexto
          id={p('nombre')}
          etiqueta={tipo === 'juridica' ? 'Razón social' : 'Nombre y apellidos'}
          valor={nombre}
          onCambio={setNombre}
          requerido
          autoComplete={tipo === 'juridica' ? 'organization' : 'name'}
          maxLength={120}
          error={errores.nombre}
        />
        <CampoTexto
          id={p('nif')}
          etiqueta={tipo === 'juridica' ? 'CIF' : 'NIF o NIE'}
          valor={nif}
          onCambio={setNif}
          requerido
          autoComplete="off"
          spellCheck={false}
          maxLength={12}
          ayuda={tipo === 'juridica' ? 'Ejemplo ficticio: B99999997' : 'Ejemplo ficticio: 00000001R o X0000000T'}
          error={errores.nif}
        />
      </div>
      <fieldset className="campo grupo-domicilio">
        <legend className="campo__etiqueta">Domicilio fiscal</legend>
        <CampoTexto
          id={p('direccion')}
          etiqueta="Dirección (calle, número, piso)"
          valor={direccion}
          onCambio={setDireccion}
          requerido
          autoComplete="street-address"
          maxLength={150}
          error={errores.direccion}
        />
        <div className="rejilla rejilla--3">
          <CampoTexto
            id={p('codigoPostal')}
            etiqueta="Código postal"
            valor={codigoPostal}
            onCambio={alCambiarCp}
            requerido
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={5}
            error={errores.codigoPostal}
          />
          <CampoTexto
            id={p('localidad')}
            etiqueta="Localidad"
            valor={localidad}
            onCambio={setLocalidad}
            requerido
            autoComplete="address-level2"
            maxLength={80}
            error={errores.localidad}
          />
          <CampoSelect
            id={p('provincia')}
            etiqueta="Provincia"
            valor={provincia}
            onCambio={setProvincia}
            requerido
            vacio="Elige una provincia"
            ayuda="Se rellena sola con el código postal."
            opciones={LISTA_PROVINCIAS.map((x) => ({ valor: x, texto: x }))}
            error={errores.provincia}
          />
        </div>
      </fieldset>
      <CampoTexto
        id={p('email')}
        etiqueta="Email"
        type="email"
        valor={email}
        onCambio={setEmail}
        autoComplete="email"
        maxLength={120}
        ayuda="Opcional. No enviamos publicidad."
        error={errores.email}
      />

      <InfoProteccionDatos />

      <Casilla id={p('consentimiento')} marcada={consentimiento} onCambio={setConsentimiento} error={errores.consentimiento}>
        He leído la información básica y la <Enlace a="/privacidad">Política de privacidad</Enlace> y doy mi consentimiento para que{' '}
        {estado.entidad.marca} trate mis datos para gestionar mis donaciones y emitir mis certificados fiscales.
      </Casilla>

      <div className="acciones">
        <button type="submit" className="boton boton--primario">{textoBoton}</button>
      </div>
    </form>
  );
}
