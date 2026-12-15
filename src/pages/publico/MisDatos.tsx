// Portal de derechos ARSULIPO de la persona donante · REQ-18
import { useRef, useState, type FormEvent } from 'react';
import { CampoSelect, CampoTexto, ResumenErrores } from '../../components/Campos';
import { Dialogo } from '../../components/Dialogo';
import { Identificacion } from '../../components/Identificacion';
import { NifEnmascarado } from '../../components/NifEnmascarado';
import { Pagina } from '../../components/Pagina';
import { TextoFacil } from '../../components/TextoFacil';
import { ANIOS_FISCALES, totalesPorAnio } from '../../domain/fiscal';
import { euros, fechaCorta } from '../../domain/formato';
import { LISTA_PROVINCIAS, provinciaDeCodigoPostal } from '../../domain/provincias';
import { crearConsentimiento, exportarDatosDonante } from '../../domain/rgpd';
import type { Donante } from '../../domain/tipos';
import { FORMAS_PAGO, PERIODICIDADES } from '../../domain/tipos';
import { esEmailValido, hayErrores, validarDomicilio, type Errores } from '../../domain/validacion';
import { descargarTexto } from '../../services/descargas';
import { Enlace } from '../../router';
import { useApp } from '../../state/AppContext';
import { useAvisos } from '../../state/Avisos';
import { useSesion } from '../../state/Sesion';

export function MisDatos() {
  const { estado } = useApp();
  const { donanteId } = useSesion();
  const donante = estado.donantes.find((d) => d.id === donanteId && !d.anonimizado);

  return (
    <Pagina
      titulo="Mis datos y certificados"
      entradilla={
        <p>
          <TextoFacil facil="Aquí puedes ver tus datos, descargar tus certificados y borrar tus datos si quieres.">
            Consulta tus datos y donaciones, descarga tus certificados y ejerce tus derechos de acceso, rectificación, supresión,
            limitación, portabilidad y oposición (RGPD).
          </TextoFacil>
        </p>
      }
    >
      {donante ? (
        <Portal donante={donante} />
      ) : (
        <section className="tarjeta" aria-labelledby="ident-titulo">
          <h2 id="ident-titulo">Identifícate</h2>
          <p>Escribe tu NIF y el código postal de tu domicilio fiscal.</p>
          <Identificacion prefijo="misdatos-" />
          <p>¿Aún no has donado? <Enlace a="/donar">Haz tu primera donación</Enlace>.</p>
        </section>
      )}
    </Pagina>
  );
}

function Portal({ donante }: { donante: Donante }) {
  const { estado, despachar } = useApp();
  const { cerrarSesionDonante } = useSesion();
  const { anunciar } = useAvisos();
  const [dialogo, setDialogo] = useState<'anonimizar' | 'eliminar' | null>(null);
  const donaciones = estado.donaciones.filter((d) => d.donanteId === donante.id).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const cuotas = estado.cuotas.filter((c) => c.donanteId === donante.id);
  const totales = totalesPorAnio(estado.donaciones, donante.id);

  const exportar = () => {
    const datos = exportarDatosDonante(estado, donante.id);
    descargarTexto(`MisDatos_${estado.entidad.marca.replace(/\W+/g, '')}_${donante.nif}.json`, JSON.stringify(datos, null, 2), 'application/json');
    anunciar('Se ha descargado un fichero JSON con todos tus datos.');
  };

  return (
    <div className="pila">
      <section className="tarjeta" aria-labelledby="sec-datos">
        <h2 id="sec-datos">Tus datos</h2>
        <dl className="lista-datos">
          <div><dt>{donante.tipo === 'juridica' ? 'Razón social' : 'Nombre y apellidos'}</dt><dd>{donante.nombre}</dd></div>
          <div><dt>NIF</dt><dd><NifEnmascarado nif={donante.nif} nombre={donante.nombre} /></dd></div>
          <div><dt>Domicilio fiscal</dt><dd>{donante.domicilio.direccion}, {donante.domicilio.codigoPostal} {donante.domicilio.localidad} ({donante.domicilio.provincia})</dd></div>
          <div><dt>Email</dt><dd>{donante.email ?? 'No facilitado'}</dd></div>
          <div><dt>Fecha de alta</dt><dd>{fechaCorta(donante.fechaAlta)}</dd></div>
        </dl>
        <p className="acciones">
          <button type="button" className="boton boton--secundario" onClick={cerrarSesionDonante}>Salir de mis datos</button>
        </p>
      </section>

      <section className="tarjeta" aria-labelledby="sec-cert">
        <h2 id="sec-cert">Tus certificados anuales</h2>
        <p>Un único certificado por año con todas tus donaciones: es el que necesitas para la renta.</p>
        <ul className="lista-botones">
          {ANIOS_FISCALES.map((a) => (
            <li key={a}>
              {totales[a] ? (
                <Enlace a={`/certificado-anual/${donante.id}/${a}`} className="boton boton--secundario">
                  Certificado {a} <span className="solo-lectores">por</span> ({euros(totales[a])})
                </Enlace>
              ) : (
                <span className="nota">{a}: sin donaciones</span>
              )}
            </li>
          ))}
        </ul>
        <p><Enlace a="/simulador">Calcular mi deducción en el IRPF</Enlace></p>
      </section>

      <section className="tarjeta" aria-labelledby="sec-don">
        <h2 id="sec-don">Tus donaciones</h2>
        {donaciones.length === 0 ? (
          <p>Todavía no hay donaciones.</p>
        ) : (
          <table className="tabla tabla-responsive">
            <caption className="solo-lectores">Historial de tus donaciones, de la más reciente a la más antigua</caption>
            <thead>
              <tr>
                <th scope="col">Fecha</th>
                <th scope="col" className="num">Importe</th>
                <th scope="col">Forma de pago</th>
                <th scope="col">Estado</th>
                <th scope="col">Certificado</th>
              </tr>
            </thead>
            <tbody>
              {donaciones.map((d) => (
                <tr key={d.id}>
                  <td data-label="Fecha">{fechaCorta(d.fecha)}</td>
                  <td data-label="Importe" className="num">{euros(d.importe)}</td>
                  <td data-label="Forma de pago">{FORMAS_PAGO[d.formaPago]}</td>
                  <td data-label="Estado">{d.estado === 'confirmada' ? 'Confirmada' : 'Anulada'}</td>
                  <td data-label="Certificado">
                    {d.estado === 'confirmada' ? (
                      <Enlace a={`/certificado/${d.id}`}>
                        Ver<span className="solo-lectores"> certificado de {fechaCorta(d.fecha)}</span>
                      </Enlace>
                    ) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {cuotas.length > 0 && (
        <section className="tarjeta" aria-labelledby="sec-cuotas">
          <h2 id="sec-cuotas">Tus cuotas periódicas</h2>
          <ul className="lista-simple">
            {cuotas.map((c) => (
              <li key={c.id} className="fila-cuota">
                <span>
                  {euros(c.importe)} · {PERIODICIDADES[c.periodicidad].toLowerCase()} · {FORMAS_PAGO[c.formaPago]} ·{' '}
                  {c.activa ? <>próxima: {fechaCorta(c.proximaFecha)}</> : <strong>pausada</strong>}
                </span>
                <button
                  type="button"
                  className="boton boton--secundario"
                  onClick={() => {
                    despachar({ tipo: 'estadoCuota', cuotaId: c.id, activa: !c.activa });
                    anunciar(c.activa ? 'Cuota pausada.' : 'Cuota reactivada.');
                  }}
                >
                  {c.activa ? 'Pausar cuota' : 'Reactivar cuota'}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="tarjeta" aria-labelledby="sec-cons">
        <h2 id="sec-cons">Consentimientos registrados</h2>
        <table className="tabla tabla-responsive">
          <caption className="solo-lectores">Registro de consentimientos y acciones sobre tus datos</caption>
          <thead>
            <tr>
              <th scope="col">Fecha y hora</th>
              <th scope="col">Acción</th>
              <th scope="col">Versión</th>
              <th scope="col">Finalidad</th>
            </tr>
          </thead>
          <tbody>
            {donante.consentimientos.map((c, i) => (
              <tr key={`${c.fechaISO}-${i}`}>
                <td data-label="Fecha y hora"><time dateTime={c.fechaISO}>{new Date(c.fechaISO).toLocaleString('es-ES')}</time></td>
                <td data-label="Acción">{c.accion === 'otorgado' ? 'Consentimiento otorgado' : c.accion === 'rectificacion' ? 'Rectificación' : 'Anonimización'}</td>
                <td data-label="Versión">{c.version}</td>
                <td data-label="Finalidad">{c.finalidad}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <Rectificar donante={donante} />

      <section className="tarjeta" aria-labelledby="sec-derechos">
        <h2 id="sec-derechos">Tus derechos</h2>
        <h3>Portabilidad y acceso</h3>
        <p>Descarga una copia de todos tus datos en un formato estructurado (JSON).</p>
        <p><button type="button" className="boton boton--secundario" onClick={exportar}><span aria-hidden="true">⬇ </span>Exportar mis datos (JSON)</button></p>

        <h3>Supresión</h3>
        <p>
          <TextoFacil facil="Puedes borrar tus datos. Si eliges «anonimizar», guardamos solo los importes, sin tu nombre.">
            La ley fiscal obliga a la entidad a conservar los importes recibidos (art. 17.3.b RGPD). Por eso te recomendamos
            <strong> anonimizar</strong>: borramos tu nombre, NIF, domicilio y email, y los importes quedan sin identificar. También
            puedes <strong>eliminar todo</strong> (en la demo se borran también las donaciones).
          </TextoFacil>
        </p>
        <p className="acciones">
          <button type="button" className="boton boton--peligro" onClick={() => setDialogo('anonimizar')}>Anonimizar mis datos</button>
          <button type="button" className="boton boton--peligro-secundario" onClick={() => setDialogo('eliminar')}>Eliminar todos mis datos</button>
        </p>

        <h3>Limitación y oposición</h3>
        <p>
          Puedes pausar tus cuotas en esta misma página o escribir a <a href={`mailto:${estado.entidad.email}`}>{estado.entidad.email}</a>.
          Si no quedas satisfecha/o, puedes reclamar ante la Agencia Española de Protección de Datos.
        </p>
      </section>

      <Dialogo
        abierto={dialogo === 'anonimizar'}
        titulo="¿Anonimizar tus datos?"
        textoConfirmar="Sí, anonimizar"
        peligro
        onCerrar={() => setDialogo(null)}
        onConfirmar={() => {
          despachar({ tipo: 'anonimizarDonante', id: donante.id, fechaISO: new Date().toISOString() });
          cerrarSesionDonante();
          anunciar('Tus datos identificativos se han anonimizado. Ya no podemos emitir certificados a tu nombre.');
        }}
      >
        <p>Se borrarán tu nombre, NIF, domicilio y email, y se pausarán tus cuotas. Esta acción no se puede deshacer y ya no podrás obtener certificados.</p>
      </Dialogo>
      <Dialogo
        abierto={dialogo === 'eliminar'}
        titulo="¿Eliminar todos tus datos?"
        textoConfirmar="Sí, eliminar todo"
        peligro
        onCerrar={() => setDialogo(null)}
        onConfirmar={() => {
          despachar({ tipo: 'eliminarDonante', id: donante.id });
          cerrarSesionDonante();
          anunciar('Se han eliminado todos tus datos y donaciones de este prototipo.');
        }}
      >
        <p>Se eliminarán tus datos, tus {donaciones.length} donaciones y tus cuotas. Esta acción no se puede deshacer.</p>
        <p>Descarga antes tus certificados si los necesitas.</p>
      </Dialogo>
    </div>
  );
}

function Rectificar({ donante }: { donante: Donante }) {
  const { despachar } = useApp();
  const { anunciar } = useAvisos();
  const [email, setEmail] = useState(donante.email ?? '');
  const [direccion, setDireccion] = useState(donante.domicilio.direccion);
  const [codigoPostal, setCodigoPostal] = useState(donante.domicilio.codigoPostal);
  const [localidad, setLocalidad] = useState(donante.domicilio.localidad);
  const [provincia, setProvincia] = useState(donante.domicilio.provincia);
  const [errores, setErrores] = useState<Errores>({});
  const resumen = useRef<HTMLDivElement>(null);

  const guardar = (e: FormEvent) => {
    e.preventDefault();
    const domicilio = { direccion: direccion.trim(), codigoPostal: codigoPostal.trim(), localidad: localidad.trim(), provincia };
    const errs = validarDomicilio(domicilio);
    if (email.trim() && !esEmailValido(email)) errs.email = 'El email no tiene un formato válido.';
    setErrores(errs);
    if (hayErrores(errs)) {
      resumen.current?.focus();
      return;
    }
    despachar({
      tipo: 'rectificarDonante',
      id: donante.id,
      cambios: { email: email.trim() || undefined, domicilio },
      registro: crearConsentimiento('Ejercicio del derecho de rectificación (email/domicilio)', new Date().toISOString(), 'rectificacion'),
    });
    anunciar('Tus datos se han actualizado.');
  };

  return (
    <section className="tarjeta" aria-labelledby="sec-rect">
      <h2 id="sec-rect">Rectificar mis datos</h2>
      <p className="nota">Para cambiar tu nombre o NIF escribe a la entidad: son datos que deben coincidir con Hacienda.</p>
      <form onSubmit={guardar} noValidate className="formulario pila">
        <ResumenErrores errores={errores} etiquetas={{ direccion: 'Dirección', codigoPostal: 'Código postal', localidad: 'Localidad', provincia: 'Provincia', email: 'Email' }} refResumen={resumen} prefijo="rect-" />
        <CampoTexto id="rect-email" etiqueta="Email" type="email" valor={email} onCambio={setEmail} autoComplete="email" error={errores.email} />
        <CampoTexto id="rect-direccion" etiqueta="Dirección" valor={direccion} onCambio={setDireccion} requerido autoComplete="street-address" error={errores.direccion} />
        <div className="rejilla rejilla--3">
          <CampoTexto
            id="rect-codigoPostal"
            etiqueta="Código postal"
            valor={codigoPostal}
            onCambio={(v) => {
              setCodigoPostal(v);
              const p = provinciaDeCodigoPostal(v.trim());
              if (p) setProvincia(p);
            }}
            requerido
            inputMode="numeric"
            maxLength={5}
            error={errores.codigoPostal}
          />
          <CampoTexto id="rect-localidad" etiqueta="Localidad" valor={localidad} onCambio={setLocalidad} requerido error={errores.localidad} />
          <CampoSelect id="rect-provincia" etiqueta="Provincia" valor={provincia} onCambio={setProvincia} requerido vacio="Elige una provincia" opciones={LISTA_PROVINCIAS.map((x) => ({ valor: x, texto: x }))} error={errores.provincia} />
        </div>
        <div className="acciones">
          <button type="submit" className="boton boton--primario">Guardar cambios</button>
        </div>
      </form>
    </section>
  );
}

