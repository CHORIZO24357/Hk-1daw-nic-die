// Registro y listado de donaciones · REQ-05
import { useState } from 'react';
import { CampoSelect } from '../../components/Campos';
import { Dialogo } from '../../components/Dialogo';
import { FormularioDonacion } from '../../components/FormularioDonacion';
import { NifEnmascarado } from '../../components/NifEnmascarado';
import { Pagina } from '../../components/Pagina';
import { ANIOS_FISCALES } from '../../domain/fiscal';
import { anioDe, euros, fechaCorta, sumarImportes } from '../../domain/formato';
import type { Donacion, FormaPago } from '../../domain/tipos';
import { FORMAS_PAGO } from '../../domain/tipos';
import { Enlace } from '../../router';
import { useApp } from '../../state/AppContext';
import { useAvisos } from '../../state/Avisos';

export function Donaciones() {
  const { estado, despachar } = useApp();
  const { anunciar } = useAvisos();
  const [anio, setAnio] = useState('2026');
  const [forma, setForma] = useState('todas');
  const [anular, setAnular] = useState<Donacion | null>(null);
  const [formKey, setFormKey] = useState(0);

  const lista = estado.donaciones
    .filter((d) => (anio === 'todos' || anioDe(d.fecha) === Number(anio)) && (forma === 'todas' || d.formaPago === forma))
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
  const total = sumarImportes(lista.filter((d) => d.estado === 'confirmada').map((d) => d.importe));
  const donante = (id: string) => estado.donantes.find((d) => d.id === id);

  return (
    <Pagina titulo="Donaciones">
      <details className="tarjeta desplegable" open>
        <summary><h2 className="desplegable__titulo">Registrar una donación</h2></summary>
        <FormularioDonacion
          key={formKey}
          modo="gestion"
          prefijo="gd-"
          onRegistrada={(d) => {
            anunciar(`Donación de ${euros(d.importe)} registrada para ${donante(d.donanteId)?.nombre ?? ''}. Código ${d.codigoCertificado}.`);
            setFormKey((k) => k + 1);
          }}
        />
      </details>

      <section aria-labelledby="gd-listado" className="seccion">
        <h2 id="gd-listado">Listado</h2>
        <div className="rejilla rejilla--2">
          <CampoSelect id="gd-anio" etiqueta="Ejercicio" valor={anio} onCambio={setAnio} opciones={[{ valor: 'todos', texto: 'Todos' }, ...ANIOS_FISCALES.map((a) => ({ valor: String(a), texto: String(a) }))]} />
          <CampoSelect
            id="gd-forma"
            etiqueta="Forma de pago"
            valor={forma}
            onCambio={setForma}
            opciones={[{ valor: 'todas', texto: 'Todas' }, ...(Object.keys(FORMAS_PAGO) as FormaPago[]).map((f) => ({ valor: f, texto: FORMAS_PAGO[f] }))]}
          />
        </div>
        <p className="nota" aria-live="polite">{lista.length} donaciones · {euros(total)} confirmados</p>
        <table className="tabla tabla-responsive">
          <caption className="solo-lectores">Donaciones filtradas, de la más reciente a la más antigua</caption>
          <thead>
            <tr>
              <th scope="col">Fecha</th>
              <th scope="col">Donante</th>
              <th scope="col">NIF</th>
              <th scope="col" className="num">Importe</th>
              <th scope="col">Forma de pago</th>
              <th scope="col">Modalidad</th>
              <th scope="col">Estado</th>
              <th scope="col">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((d) => {
              const p = donante(d.donanteId);
              return (
                <tr key={d.id} className={d.estado === 'anulada' ? 'fila--anulada' : undefined}>
                  <td data-label="Fecha">{fechaCorta(d.fecha)}</td>
                  <td data-label="Donante">{p && !p.anonimizado ? <Enlace a={`/gestion/donantes/${p.id}`}>{p.nombre}</Enlace> : p?.nombre ?? '—'}</td>
                  <td data-label="NIF">{p ? <NifEnmascarado nif={p.nif} nombre={p.nombre} /> : '—'}</td>
                  <td data-label="Importe" className="num">{euros(d.importe)}</td>
                  <td data-label="Forma de pago">{FORMAS_PAGO[d.formaPago]}</td>
                  <td data-label="Modalidad">{d.modalidad === 'periodica' ? 'Periódica' : 'Puntual'}</td>
                  <td data-label="Estado">{d.estado === 'confirmada' ? 'Confirmada' : 'Anulada'}</td>
                  <td data-label="Acciones">
                    {d.estado === 'confirmada' && p && !p.anonimizado && (
                      <span className="acciones acciones--compactas">
                        <Enlace a={`/certificado/${d.id}`}>Certificado<span className="solo-lectores"> de {p.nombre} del {fechaCorta(d.fecha)}</span></Enlace>
                        <button type="button" className="boton boton--mini boton--peligro-secundario" onClick={() => setAnular(d)}>
                          Anular<span className="solo-lectores"> donación de {p.nombre} del {fechaCorta(d.fecha)}</span>
                        </button>
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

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
        {anular && <p>Donación de {euros(anular.importe)} del {fechaCorta(anular.fecha)} de {donante(anular.donanteId)?.nombre}.</p>}
      </Dialogo>
    </Pagina>
  );
}
