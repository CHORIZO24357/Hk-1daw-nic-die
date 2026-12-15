// Listado y alta de donantes con NIF enmascarado · REQ-03, REQ-19
import { useState } from 'react';
import { CampoTexto } from '../../components/Campos';
import { FormularioDonante } from '../../components/FormularioDonante';
import { NifEnmascarado } from '../../components/NifEnmascarado';
import { Pagina } from '../../components/Pagina';
import { esRecurrente, totalesPorAnio } from '../../domain/fiscal';
import { euros, sumarImportes } from '../../domain/formato';
import { Enlace, navegar } from '../../router';
import { useApp } from '../../state/AppContext';
import { useAvisos } from '../../state/Avisos';

function normalizar(t: string): string {
  return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export function Donantes() {
  const { estado } = useApp();
  const [q, setQ] = useState('');
  const anio = 2026;
  const lista = estado.donantes
    .filter((d) => normalizar(`${d.nombre} ${d.domicilio.localidad}`).includes(normalizar(q.trim())))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  return (
    <Pagina titulo="Donantes" entradilla={<p>{estado.donantes.length} personas y entidades registradas. Los NIF se muestran ocultos parcialmente.</p>}>
      <div className="barra-herramientas">
        <CampoTexto id="buscar-donante" etiqueta="Buscar por nombre o localidad" type="search" valor={q} onCambio={setQ} autoComplete="off" />
        <Enlace a="/gestion/donantes/nuevo" className="boton boton--primario">
          <span aria-hidden="true">＋ </span>Nueva persona donante
        </Enlace>
      </div>
      <p aria-live="polite" className="nota">{lista.length === estado.donantes.length ? `Mostrando las ${lista.length} personas donantes.` : `${lista.length} resultados para «${q}».`}</p>
      <table className="tabla tabla-responsive">
        <caption className="solo-lectores">Listado de personas donantes</caption>
        <thead>
          <tr>
            <th scope="col">Nombre o razón social</th>
            <th scope="col">NIF</th>
            <th scope="col">Localidad</th>
            <th scope="col" className="num">Total histórico</th>
            <th scope="col">Recurrente {anio}</th>
            <th scope="col">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {lista.map((d) => {
            const t = totalesPorAnio(estado.donaciones, d.id);
            return (
              <tr key={d.id}>
                <th scope="row" data-label="Nombre">
                  {d.nombre}
                  {d.tipo === 'juridica' && <span className="etiqueta etiqueta--neutra">Empresa</span>}
                  {d.anonimizado && <span className="etiqueta etiqueta--neutra">Anonimizado</span>}
                </th>
                <td data-label="NIF"><NifEnmascarado nif={d.nif} nombre={d.nombre} /></td>
                <td data-label="Localidad">{d.domicilio.localidad || '—'}</td>
                <td data-label="Total histórico" className="num">{euros(sumarImportes(Object.values(t)))}</td>
                <td data-label={`Recurrente ${anio}`}>{esRecurrente(t, anio) ? <span className="etiqueta etiqueta--exito">Sí</span> : 'No'}</td>
                <td data-label="Acciones">
                  <Enlace a={`/gestion/donantes/${d.id}`}>Ver ficha<span className="solo-lectores"> de {d.nombre}</span></Enlace>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Pagina>
  );
}

export function NuevoDonante() {
  const { anunciar } = useAvisos();
  return (
    <Pagina titulo="Nueva persona donante">
      <div className="tarjeta">
        <FormularioDonante
          prefijo="gest-alta-"
          textoBoton="Dar de alta"
          onGuardado={(d) => {
            anunciar(`${d.nombre} se ha dado de alta.`);
            navegar(`/gestion/donantes/${d.id}`);
          }}
        />
      </div>
    </Pagina>
  );
}
