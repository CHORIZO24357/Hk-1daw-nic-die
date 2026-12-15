// Ficha de donante: histórico filtrable, cuotas periódicas y simulador · REQ-10, REQ-11, REQ-05.6
import { useState } from 'react';
import { CampoSelect } from '../../components/Campos';
import { Dialogo } from '../../components/Dialogo';
import { FormularioDonacion } from '../../components/FormularioDonacion';
import { NifEnmascarado } from '../../components/NifEnmascarado';
import { Pagina } from '../../components/Pagina';
import { SimuladorIRPF } from '../../components/SimuladorIRPF';
import { ANIOS_FISCALES, esRecurrente, totalesPorAnio } from '../../domain/fiscal';
import { anioDe, euros, fechaCorta, hoyISO } from '../../domain/formato';
import { registrarSiguienteCuota } from '../../domain/periodicas';
import type { CuotaPeriodica, Donacion } from '../../domain/tipos';
import { FORMAS_PAGO, PERIODICIDADES } from '../../domain/tipos';
import { Enlace } from '../../router';
import { useApp } from '../../state/AppContext';
import { useAvisos } from '../../state/Avisos';

export function DetalleDonante({ id }: { id: string }) {
  const { estado, despachar, estadoActual } = useApp();
  const { anunciar } = useAvisos();
  const [filtro, setFiltro] = useState('todos');
  const [anular, setAnular] = useState<Donacion | null>(null);
  const [anticipar, setAnticipar] = useState<CuotaPeriodica | null>(null);
  const [mostrarForm, setMostrarForm] = useState(false);
  const d = estado.donantes.find((x) => x.id === id);

  if (!d) {
    return (
      <Pagina titulo="Donante no encontrado">
        <p><Enlace a="/gestion/donantes">Volver al listado</Enlace></p>
      </Pagina>
    );
  }

  const hoy = hoyISO();
  const ultimo = d.consentimientos[d.consentimientos.length - 1];
  const totales = totalesPorAnio(estado.donaciones, d.id);
  const donaciones = estado.donaciones
    .filter((x) => x.donanteId === d.id && (filtro === 'todos' || anioDe(x.fecha) === Number(filtro)))
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
  const cuotas = estado.cuotas.filter((c) => c.donanteId === d.id);

  const cobrar = (c: CuotaPeriodica) => {
    const anteriorRec = esRecurrente(totalesPorAnio(estadoActual().donaciones, d.id), anioDe(hoy));
    const r = registrarSiguienteCuota(estadoActual(), c.id, hoy);
    const cuota = r.estado.cuotas.find((x) => x.id === c.id);
    if (!cuota) return;
    despachar({ tipo: 'aplicarCuota', donacion: r.donacion, cuota });
    const ahoraRec = esRecurrente(totalesPorAnio(r.estado.donaciones, d.id), anioDe(r.donacion.fecha));
    anunciar(
      `Cuota de ${euros(r.donacion.importe)} registrada con fecha ${fechaCorta(r.donacion.fecha)}. Próxima cuota: ${fechaCorta(cuota.proximaFecha)}.` +
        (!anteriorRec && ahoraRec ? ` ${d.nombre} pasa a ser donante recurrente en ${anioDe(r.donacion.fecha)}.` : ''),
    );
  };

  return (
    <Pagina titulo={d.nombre} entradilla={<p><Enlace a="/gestion/donantes">← Volver al listado de donantes</Enlace></p>}>
      <section className="tarjeta" aria-labelledby="dd-datos">
        <h2 id="dd-datos">Datos fiscales</h2>
        <dl className="lista-datos">
          <div><dt>Tipo</dt><dd>{d.tipo === 'juridica' ? 'Persona jurídica (Impuesto sobre Sociedades)' : 'Persona física (IRPF)'}</dd></div>
          <div><dt>NIF</dt><dd><NifEnmascarado nif={d.nif} nombre={d.nombre} /></dd></div>
          <div><dt>Domicilio fiscal</dt><dd>{d.anonimizado ? '—' : `${d.domicilio.direccion}, ${d.domicilio.codigoPostal} ${d.domicilio.localidad} (${d.domicilio.provincia})`}</dd></div>
          <div><dt>Email</dt><dd>{d.email ?? 'No facilitado'}</dd></div>
          <div><dt>Consentimiento</dt><dd>{ultimo ? `${ultimo.version} · ${new Date(ultimo.fechaISO).toLocaleString('es-ES')}` : '—'}</dd></div>
        </dl>
      </section>

      <section className="tarjeta" aria-labelledby="dd-totales">
        <h2 id="dd-totales">Totales por ejercicio</h2>
        <table className="tabla tabla-responsive">
          <caption className="solo-lectores">Total donado y recurrencia por ejercicio</caption>
          <thead>
            <tr>
              <th scope="col">Ejercicio</th>
              <th scope="col" className="num">Total</th>
              <th scope="col">Recurrente</th>
              <th scope="col">Certificado anual</th>
            </tr>
          </thead>
          <tbody>
            {ANIOS_FISCALES.map((a) => (
              <tr key={a}>
                <th scope="row" data-label="Ejercicio">{a}</th>
                <td data-label="Total" className="num">{euros(totales[a] ?? 0)}</td>
                <td data-label="Recurrente">{esRecurrente(totales, a) ? <span className="etiqueta etiqueta--exito">Sí</span> : 'No'}</td>
                <td data-label="Certificado anual">
                  {totales[a] && !d.anonimizado ? <Enlace a={`/certificado-anual/${d.id}/${a}`}>Ver certificado {a}</Enlace> : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="tarjeta" aria-labelledby="dd-cuotas">
        <h2 id="dd-cuotas">Cuotas periódicas</h2>
        {cuotas.length === 0 ? (
          <p>No tiene cuotas periódicas.</p>
        ) : (
          <ul className="lista-simple">
            {cuotas.map((c) => (
              <li key={c.id} className="fila-cuota">
                <div>
                  <p>
                    <strong>{euros(c.importe)}</strong> {PERIODICIDADES[c.periodicidad].toLowerCase()} · {FORMAS_PAGO[c.formaPago]} · desde {fechaCorta(c.fechaInicio)}
                  </p>
                  <p>
                    {c.activa ? <>Próxima cuota: <strong>{fechaCorta(c.proximaFecha)}</strong>{c.proximaFecha > hoy && ' (futura)'}</> : <span className="etiqueta etiqueta--neutra">Pausada</span>}
                  </p>
                </div>
                <div className="acciones">
                  <button
                    type="button"
                    className="boton boton--primario"
                    aria-disabled={!c.activa}
                    onClick={() => {
                      if (!c.activa) {
                        anunciar('La cuota está pausada. Reactívala para registrar cobros.', 'error');
                        return;
                      }
                      if (c.proximaFecha > hoy) setAnticipar(c);
                      else cobrar(c);
                    }}
                  >
                    Registrar siguiente cuota
                  </button>
                  <button
                    type="button"
                    className="boton boton--secundario"
                    onClick={() => {
                      despachar({ tipo: 'estadoCuota', cuotaId: c.id, activa: !c.activa });
                      anunciar(c.activa ? 'Cuota pausada.' : 'Cuota reactivada.');
                    }}
                  >
                    {c.activa ? 'Pausar' : 'Reactivar'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="tarjeta" aria-labelledby="dd-hist">
        <h2 id="dd-hist">Historial de donaciones</h2>
        <div className="barra-herramientas">
          <CampoSelect
            id="dd-filtro"
            etiqueta="Filtrar por ejercicio"
            valor={filtro}
            onCambio={setFiltro}
            opciones={[{ valor: 'todos', texto: 'Todos los ejercicios' }, ...ANIOS_FISCALES.map((a) => ({ valor: String(a), texto: String(a) }))]}
          />
          {!d.anonimizado && (
            <button type="button" className="boton boton--secundario" aria-expanded={mostrarForm} aria-controls="dd-nueva" onClick={() => setMostrarForm((v) => !v)}>
              {mostrarForm ? 'Ocultar formulario' : 'Registrar donación'}
            </button>
          )}
        </div>
        <div id="dd-nueva" hidden={!mostrarForm}>
          {mostrarForm && (
            <FormularioDonacion
              modo="gestion"
              donanteId={d.id}
              prefijo="dd-don-"
              onRegistrada={(x) => {
                setMostrarForm(false);
                anunciar(`Donación de ${euros(x.importe)} registrada.`);
              }}
            />
          )}
        </div>
        <p className="nota" aria-live="polite">{donaciones.length} donaciones · total {euros(donaciones.filter((x) => x.estado === 'confirmada').reduce((s, x) => s + x.importe, 0))}</p>
        <table className="tabla tabla-responsive">
          <caption className="solo-lectores">Historial cronológico de donaciones</caption>
          <thead>
            <tr>
              <th scope="col">Fecha</th>
              <th scope="col" className="num">Importe</th>
              <th scope="col">Forma de pago</th>
              <th scope="col">Modalidad</th>
              <th scope="col">Estado</th>
              <th scope="col">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {donaciones.map((x) => (
              <tr key={x.id} className={x.estado === 'anulada' ? 'fila--anulada' : undefined}>
                <td data-label="Fecha">{fechaCorta(x.fecha)}</td>
                <td data-label="Importe" className="num">{euros(x.importe)}</td>
                <td data-label="Forma de pago">{FORMAS_PAGO[x.formaPago]}</td>
                <td data-label="Modalidad">{x.modalidad === 'periodica' ? `Periódica (${PERIODICIDADES[x.periodicidad ?? 'mensual'].toLowerCase()})` : 'Puntual'}</td>
                <td data-label="Estado">{x.estado === 'confirmada' ? 'Confirmada' : 'Anulada'}</td>
                <td data-label="Acciones">
                  {x.estado === 'confirmada' && !d.anonimizado && (
                    <span className="acciones acciones--compactas">
                      <Enlace a={`/certificado/${x.id}`}>Certificado<span className="solo-lectores"> del {fechaCorta(x.fecha)}</span></Enlace>
                      <button type="button" className="boton boton--mini boton--peligro-secundario" onClick={() => setAnular(x)}>
                        Anular<span className="solo-lectores"> donación del {fechaCorta(x.fecha)}</span>
                      </button>
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {!d.anonimizado && (
        <section className="tarjeta" aria-labelledby="dd-sim">
          <h2 id="dd-sim">Simulador de deducción</h2>
          <SimuladorIRPF donantes={[d]} donanteInicialId={d.id} />
        </section>
      )}

      <Dialogo
        abierto={!!anular}
        titulo="¿Anular esta donación?"
        textoConfirmar="Sí, anular"
        peligro
        onCerrar={() => setAnular(null)}
        onConfirmar={() => {
          if (!anular) return;
          despachar({ tipo: 'anularDonacion', id: anular.id });
          anunciar('Donación anulada. Ya no cuenta en certificados ni en el Modelo 182.');
        }}
      >
        {anular && <p>Donación de {euros(anular.importe)} del {fechaCorta(anular.fecha)}. Dejará de contar en certificados, totales y Modelo 182.</p>}
      </Dialogo>
      <Dialogo
        abierto={!!anticipar}
        titulo="¿Registrar la cuota por adelantado?"
        textoConfirmar="Sí, registrar hoy"
        onCerrar={() => setAnticipar(null)}
        onConfirmar={() => anticipar && cobrar(anticipar)}
      >
        {anticipar && <p>La próxima cuota está prevista para el {fechaCorta(anticipar.proximaFecha)}. Se registrará con fecha de hoy ({fechaCorta(hoy)}).</p>}
      </Dialogo>
    </Pagina>
  );
}
