// Cuadro de mando de la ONG · REQ-13, REQ-19
import { useState } from 'react';
import { CampoSelect } from '../../components/Campos';
import { GraficoBarras } from '../../components/GraficoBarras';
import { NifEnmascarado } from '../../components/NifEnmascarado';
import { Pagina } from '../../components/Pagina';
import { ANIOS_FISCALES, calcularDeduccion, esRecurrente, totalesPorAnio } from '../../domain/fiscal';
import { euros, fechaCorta } from '../../domain/formato';
import { calcularMetricas, EQUIVALENCIAS } from '../../domain/impacto';
import { importeAnualCuota } from '../../domain/periodicas';
import { PERIODICIDADES } from '../../domain/tipos';
import { Enlace } from '../../router';
import { useApp } from '../../state/AppContext';

export function CuadroMando() {
  const { estado } = useApp();
  const [anio, setAnio] = useState(2026);
  const m = calcularMetricas(estado, anio);

  const filas = estado.donantes
    .map((d) => {
      const t = totalesPorAnio(estado.donaciones, d.id);
      const total = t[anio] ?? 0;
      const rec = esRecurrente(t, anio);
      return { d, total, rec, ded: calcularDeduccion(total, rec, d.tipo).deduccionTotal };
    })
    .filter((f) => f.total > 0)
    .sort((a, b) => b.total - a.total);

  const cuotas = estado.cuotas.filter((c) => c.activa);
  const nombre = (id: string) => estado.donantes.find((d) => d.id === id)?.nombre ?? '—';

  return (
    <Pagina titulo="Cuadro de mando" entradilla={<p>Resumen de la actividad de {estado.entidad.marca} para tomar decisiones y rendir cuentas.</p>}>
      <div className="rejilla rejilla--2">
        <CampoSelect id="cm-anio" etiqueta="Ejercicio" valor={String(anio)} onCambio={(v) => setAnio(Number(v))} requerido opciones={ANIOS_FISCALES.map((a) => ({ valor: String(a), texto: String(a) }))} />
      </div>

      <section aria-labelledby="cm-kpis" className="seccion">
        <h2 id="cm-kpis">Indicadores de {anio}</h2>
        <dl className="kpis">
          <div className="kpi kpi--destacado">
            <dt>Total recaudado</dt>
            <dd>{euros(m.totalRecaudado)}</dd>
            {m.variacionAnterior !== null && (
              <dd className="kpi__variacion">
                {m.variacionAnterior >= 0 ? '▲' : '▼'} {Math.abs(m.variacionAnterior)} % respecto a {anio - 1}
              </dd>
            )}
          </div>
          <div className="kpi"><dt>Donaciones</dt><dd>{m.numDonaciones}</dd></div>
          <div className="kpi"><dt>Personas donantes</dt><dd>{m.numDonantes}</dd></div>
          <div className="kpi"><dt>Donación media</dt><dd>{euros(m.donacionMedia)}</dd></div>
          <div className="kpi"><dt>Donantes recurrentes</dt><dd>{m.numRecurrentes} <span className="kpi__unidad">({m.porcentajeRecurrentes} %)</span></dd></div>
          <div className="kpi"><dt>Cuotas periódicas activas</dt><dd>{m.cuotasActivas}</dd></div>
          <div className="kpi"><dt>Ingreso anual comprometido</dt><dd>{euros(m.ingresoAnualComprometido)}</dd></div>
          <div className="kpi"><dt>Deducciones estimadas de donantes</dt><dd>{euros(m.deduccionesEstimadas)}</dd></div>
        </dl>
      </section>

      <section aria-labelledby="cm-impacto" className="seccion">
        <h2 id="cm-impacto">Impacto social</h2>
        <p>
          Lo recaudado en {anio} equivale aproximadamente a <strong>{m.cestas} {EQUIVALENCIAS.cestaBasica.texto}</strong> o a{' '}
          <strong>{m.horas} {EQUIVALENCIAS.horaAcompanamiento.texto}</strong>. A quienes donaron, su ayuda les costó en realidad{' '}
          <strong>{euros(m.costeNetoDonantes)}</strong> gracias a las deducciones.
        </p>
      </section>

      <section aria-labelledby="cm-graficos" className="seccion">
        <h2 id="cm-graficos">Gráficos</h2>
        <div className="rejilla rejilla--3">
          <GraficoBarras titulo="Recaudación por año" datos={m.porAnio} formato={euros} />
          <GraficoBarras titulo={`Por mes (${anio})`} datos={m.porMes} formato={euros} />
          <GraficoBarras titulo={`Por forma de pago (${anio})`} datos={m.porFormaPago} formato={euros} />
        </div>
      </section>

      <section aria-labelledby="cm-donantes" className="seccion">
        <h2 id="cm-donantes">Donantes de {anio}</h2>
        <table className="tabla tabla-responsive">
          <caption className="solo-lectores">Donantes del ejercicio ordenados por importe</caption>
          <thead>
            <tr>
              <th scope="col">Nombre</th>
              <th scope="col">NIF</th>
              <th scope="col" className="num">Total {anio}</th>
              <th scope="col">Recurrente</th>
              <th scope="col" className="num">Deducción estimada</th>
            </tr>
          </thead>
          <tbody>
            {filas.map(({ d, total, rec, ded }) => (
              <tr key={d.id}>
                <th scope="row" data-label="Nombre">
                  {d.anonimizado ? d.nombre : <Enlace a={`/gestion/donantes/${d.id}`}>{d.nombre}</Enlace>}
                </th>
                <td data-label="NIF"><NifEnmascarado nif={d.nif} nombre={d.nombre} /></td>
                <td data-label={`Total ${anio}`} className="num">{euros(total)}</td>
                <td data-label="Recurrente">{rec ? <span className="etiqueta etiqueta--exito">Sí</span> : 'No'}</td>
                <td data-label="Deducción estimada" className="num">{euros(ded)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="cm-cuotas" className="seccion">
        <h2 id="cm-cuotas">Cuotas periódicas activas</h2>
        {cuotas.length === 0 ? (
          <p>No hay cuotas activas.</p>
        ) : (
          <ul className="lista-simple">
            {cuotas.map((c) => (
              <li key={c.id}>
                <Enlace a={`/gestion/donantes/${c.donanteId}`}>{nombre(c.donanteId)}</Enlace>: {euros(c.importe)}{' '}
                {PERIODICIDADES[c.periodicidad].toLowerCase()} ({euros(importeAnualCuota(c))} al año) · próxima cuota {fechaCorta(c.proximaFecha)}
              </li>
            ))}
          </ul>
        )}
      </section>
    </Pagina>
  );
}
