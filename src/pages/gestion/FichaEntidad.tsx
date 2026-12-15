// Ficha editable de la entidad + seguridad del panel · REQ-01, REQ-20.5
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { CampoArea, CampoSelect, CampoTexto, Casilla, ResumenErrores } from '../../components/Campos';
import { Logo } from '../../components/Logo';
import { Pagina } from '../../components/Pagina';
import { normalizarNif } from '../../domain/nif';
import { LISTA_PROVINCIAS, provinciaDeCodigoPostal } from '../../domain/provincias';
import type { Entidad } from '../../domain/tipos';
import { hayErrores, validarEntidad, type Errores } from '../../domain/validacion';
import { crearSeguridad } from '../../services/cripto';
import { Enlace } from '../../router';
import { useApp } from '../../state/AppContext';
import { useAvisos } from '../../state/Avisos';

const ETIQUETAS: Record<string, string> = {
  denominacion: 'Denominación social', marca: 'Marca visible', nif: 'NIF', direccion: 'Dirección', codigoPostal: 'Código postal',
  localidad: 'Localidad', provincia: 'Provincia', email: 'Email', telefono: 'Teléfono', mision: 'Misión',
  destinoDonaciones: 'Destino de las donaciones', logoAlt: 'Texto alternativo del logotipo', firmanteNombre: 'Persona firmante', firmanteCargo: 'Cargo',
};

const MAX_LOGO = 300 * 1024;

export function FichaEntidad() {
  const { estado, despachar } = useApp();
  const { anunciar } = useAvisos();
  const [f, setF] = useState<Entidad>(estado.entidad);
  const [errores, setErrores] = useState<Errores>({});
  const [errorLogo, setErrorLogo] = useState<string>();
  const resumen = useRef<HTMLDivElement>(null);

  const set = <K extends keyof Entidad>(k: K, v: Entidad[K]) => setF((x) => ({ ...x, [k]: v }));
  const setDom = (k: keyof Entidad['domicilio'], v: string) => setF((x) => ({ ...x, domicilio: { ...x.domicilio, [k]: v } }));

  const subirLogo = (e: ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    setErrorLogo(undefined);
    if (!archivo) return;
    if (!['image/png', 'image/jpeg', 'image/svg+xml'].includes(archivo.type)) {
      setErrorLogo('Formato no admitido. Usa PNG, JPG o SVG.');
      return;
    }
    if (archivo.size > MAX_LOGO) {
      setErrorLogo('El logotipo no puede superar 300 KB.');
      return;
    }
    const lector = new FileReader();
    lector.onload = () => set('logoDataUrl', String(lector.result));
    lector.readAsDataURL(archivo);
  };

  const guardar = (e: FormEvent) => {
    e.preventDefault();
    const entidad = { ...f, nif: normalizarNif(f.nif) };
    const errs = validarEntidad(entidad);
    setErrores(errs);
    if (hayErrores(errs)) {
      resumen.current?.focus();
      return;
    }
    despachar({ tipo: 'actualizarEntidad', entidad });
    anunciar('Ficha guardada. La página pública y los certificados ya muestran los nuevos datos.');
  };

  return (
    <Pagina titulo="Ficha de la entidad" entradilla={<p>Estos datos generan la <Enlace a="/">página pública de donaciones</Enlace> y aparecen en todos los certificados.</p>}>
      <form onSubmit={guardar} noValidate className="formulario pila">
        <ResumenErrores errores={errores} etiquetas={ETIQUETAS} refResumen={resumen} prefijo="ent-" />

        <section className="tarjeta pila" aria-labelledby="ent-ident">
          <h2 id="ent-ident">Identificación</h2>
          <div className="rejilla rejilla--2">
            <CampoTexto id="ent-denominacion" etiqueta="Denominación social" valor={f.denominacion} onCambio={(v) => set('denominacion', v)} requerido error={errores.denominacion} />
            <CampoTexto id="ent-marca" etiqueta="Marca visible" valor={f.marca} onCambio={(v) => set('marca', v)} requerido error={errores.marca} />
            <CampoTexto id="ent-nif" etiqueta="NIF / CIF" valor={f.nif} onCambio={(v) => set('nif', v)} requerido spellCheck={false} ayuda="Se valida el dígito de control. Ficticio: G99999997." error={errores.nif} />
          </div>
          <Casilla id="ent-ley49" marcada={f.acogidaLey49} onCambio={(v) => set('acogidaLey49', v)}>
            Confirmo que la entidad está acogida al régimen fiscal especial de la <strong>Ley 49/2002, de 23 de diciembre</strong>, y
            es beneficiaria del mecenazgo (art. 16). Sin esta confirmación no se emiten certificados.
          </Casilla>
          {!f.acogidaLey49 && <p className="aviso-alerta">Mientras no esté marcada, la aplicación no emitirá certificados de donación.</p>}
        </section>

        <section className="tarjeta pila" aria-labelledby="ent-dom">
          <h2 id="ent-dom">Domicilio fiscal y contacto</h2>
          <CampoTexto id="ent-direccion" etiqueta="Dirección" valor={f.domicilio.direccion} onCambio={(v) => setDom('direccion', v)} requerido error={errores.direccion} />
          <div className="rejilla rejilla--3">
            <CampoTexto
              id="ent-codigoPostal"
              etiqueta="Código postal"
              valor={f.domicilio.codigoPostal}
              onCambio={(v) => {
                setDom('codigoPostal', v);
                const p = provinciaDeCodigoPostal(v.trim());
                if (p) setDom('provincia', p);
              }}
              requerido
              inputMode="numeric"
              maxLength={5}
              error={errores.codigoPostal}
            />
            <CampoTexto id="ent-localidad" etiqueta="Localidad" valor={f.domicilio.localidad} onCambio={(v) => setDom('localidad', v)} requerido error={errores.localidad} />
            <CampoSelect id="ent-provincia" etiqueta="Provincia" valor={f.domicilio.provincia} onCambio={(v) => setDom('provincia', v)} requerido vacio="Elige una provincia" opciones={LISTA_PROVINCIAS.map((x) => ({ valor: x, texto: x }))} error={errores.provincia} />
          </div>
          <div className="rejilla rejilla--2">
            <CampoTexto id="ent-email" etiqueta="Email de contacto" type="email" valor={f.email} onCambio={(v) => set('email', v)} requerido error={errores.email} />
            <CampoTexto id="ent-telefono" etiqueta="Teléfono" type="tel" valor={f.telefono} onCambio={(v) => set('telefono', v)} requerido error={errores.telefono} />
          </div>
        </section>

        <section className="tarjeta pila" aria-labelledby="ent-sec-mision">
          <h2 id="ent-sec-mision">Misión y destino de los fondos</h2>
          <CampoArea id="ent-mision" etiqueta="Misión" valor={f.mision} onCambio={(v) => set('mision', v)} requerido maxLength={400} error={errores.mision} />
          <CampoArea
            id="ent-destinoDonaciones"
            etiqueta="Destino de las donaciones"
            valor={f.destinoDonaciones}
            onCambio={(v) => set('destinoDonaciones', v)}
            requerido
            maxLength={300}
            ayuda="Aparece en el certificado: «el importe donado se destinará, en cumplimiento de su finalidad estatutaria, a…»"
            error={errores.destinoDonaciones}
          />
        </section>

        <section className="tarjeta pila" aria-labelledby="ent-logo">
          <h2 id="ent-logo">Logotipo</h2>
          <div className="fila-logo">
            <Logo entidad={f} tamano={96} />
            <div className="pila">
              <div className={`campo ${errorLogo ? 'campo--error' : ''}`}>
                <label htmlFor="ent-logo-archivo" className="campo__etiqueta">Subir logotipo <span className="opcional">(opcional, PNG, JPG o SVG, máx. 300 KB)</span></label>
                <input id="ent-logo-archivo" type="file" accept="image/png,image/jpeg,image/svg+xml" onChange={subirLogo} className="campo__control" aria-describedby={errorLogo ? 'ent-logo-error' : undefined} aria-invalid={errorLogo ? true : undefined} />
                {errorLogo && <p id="ent-logo-error" className="campo__error">{errorLogo}</p>}
              </div>
              {f.logoDataUrl && (
                <button type="button" className="boton boton--secundario" onClick={() => set('logoDataUrl', null)}>Usar el logotipo por defecto</button>
              )}
            </div>
          </div>
          <CampoTexto id="ent-logoAlt" etiqueta="Texto alternativo del logotipo" valor={f.logoAlt} onCambio={(v) => set('logoAlt', v)} requerido ayuda="Describe el logotipo para quien usa lector de pantalla." error={errores.logoAlt} />
        </section>

        <section className="tarjeta pila" aria-labelledby="ent-firma">
          <h2 id="ent-firma">Firma de los certificados</h2>
          <div className="rejilla rejilla--2">
            <CampoTexto id="ent-firmanteNombre" etiqueta="Persona firmante" valor={f.firmanteNombre} onCambio={(v) => set('firmanteNombre', v)} requerido error={errores.firmanteNombre} />
            <CampoTexto id="ent-firmanteCargo" etiqueta="Cargo" valor={f.firmanteCargo} onCambio={(v) => set('firmanteCargo', v)} requerido error={errores.firmanteCargo} />
          </div>
        </section>

        <div className="acciones acciones--fija">
          <button type="submit" className="boton boton--primario boton--grande">Guardar ficha</button>
          <button type="button" className="boton boton--secundario" onClick={() => { setF(estado.entidad); setErrores({}); }}>Descartar cambios</button>
        </div>
      </form>

      <SeguridadPanel />
    </Pagina>
  );
}

function SeguridadPanel() {
  const { estado, despachar } = useApp();
  const { anunciar } = useAvisos();
  const [pin, setPin] = useState('');
  const [pin2, setPin2] = useState('');
  const [errores, setErrores] = useState<Errores>({});

  const cambiar = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Errores = {};
    if (pin.length < 6) errs.pin = 'El PIN debe tener al menos 6 caracteres.';
    if (pin !== pin2) errs.pin2 = 'Los dos PIN no coinciden.';
    setErrores(errs);
    if (hayErrores(errs)) return;
    const seguridad = await crearSeguridad(pin, estado.seguridad.protegerPanel);
    despachar({ tipo: 'seguridad', seguridad });
    setPin('');
    setPin2('');
    anunciar('PIN cambiado. Solo se ha guardado su huella SHA-256 con una sal nueva.');
  };

  return (
    <section className="tarjeta pila" aria-labelledby="ent-seg">
      <h2 id="ent-seg">Seguridad del panel de gestión</h2>
      <Casilla
        id="ent-proteger"
        marcada={estado.seguridad.protegerPanel}
        onCambio={(v) => despachar({ tipo: 'seguridad', seguridad: { ...estado.seguridad, protegerPanel: v } })}
      >
        Pedir PIN para entrar al panel de gestión
      </Casilla>
      <form onSubmit={(e) => void cambiar(e)} noValidate className="formulario pila" aria-labelledby="ent-seg-cambiar">
        <h3 id="ent-seg-cambiar">Cambiar el PIN</h3>
        <p className="nota">«Restaurar datos de demo» vuelve a poner el PIN público de demostración.</p>
        <div className="rejilla rejilla--2">
          <CampoTexto id="ent-pin" etiqueta="Nuevo PIN" type="password" valor={pin} onCambio={setPin} requerido autoComplete="new-password" error={errores.pin} />
          <CampoTexto id="ent-pin2" etiqueta="Repite el nuevo PIN" type="password" valor={pin2} onCambio={setPin2} requerido autoComplete="new-password" error={errores.pin2} />
        </div>
        <div className="acciones">
          <button type="submit" className="boton boton--secundario">Cambiar PIN</button>
        </div>
      </form>
    </section>
  );
}
