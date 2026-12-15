// Desglose visual de la deducción fiscal · REQ-11.3
import { useId } from 'react';
import type { ResultadoDeduccion } from '../domain/fiscal';
import { LIMITE_TRAMO_80 } from '../domain/fiscal';
import { euros } from '../domain/formato';

export function BarraTramo80({ base }: { base: number }) {
  const id = useId();
  const valor = Math.min(base, LIMITE_TRAMO_80);
  const pct = Math.round((valor / LIMITE_TRAMO_80) * 100);
  const texto =
    base >= LIMITE_TRAMO_80
      ? `Tramo del 80 % completo: ${euros(LIMITE_TRAMO_80)} de ${euros(LIMITE_TRAMO_80)}.`
      : `${euros(valor)} de ${euros(LIMITE_TRAMO_80)}. Te faltan ${euros(LIMITE_TRAMO_80 - valor)} para aprovechar todo el 80 %.`;
  return (
    <div className="barra-progreso">
      <p className="barra-progreso__etiqueta" id={`${id}-etiqueta`}>Progreso hacia los 250 € con deducción del 80 %</p>
      <div
        className="barra-progreso__pista"
        role="progressbar"
        aria-labelledby={`${id}-etiqueta`}
        aria-valuemin={0}
        aria-valuemax={LIMITE_TRAMO_80}
        aria-valuenow={valor}
        aria-valuetext={texto}
      >
        <div className="barra-progreso__relleno" style={{ width: `${pct}%` }} />
      </div>
      <p className="barra-progreso__texto">{texto}</p>
    </div>
  );
}

export function DesgloseDeduccion({ r, titulo }: { r: ResultadoDeduccion; titulo?: string }) {
  return (
    <div className="desglose">
      {titulo && <h3>{titulo}</h3>}
      <dl className="kpis kpis--3">
        <div className="kpi kpi--destacado">
          <dt>Te devuelve Hacienda</dt>
          <dd>{euros(r.deduccionTotal)}</dd>
        </div>
        <div className="kpi">
          <dt>Coste real neto</dt>
          <dd>{euros(r.costeNeto)}</dd>
        </div>
        <div className="kpi">
          <dt>Deducción efectiva</dt>
          <dd>{r.porcentajeEfectivo.toLocaleString('es-ES')} %</dd>
        </div>
      </dl>
      <table className="tabla tabla-responsive">
        <caption>
          Desglose ({r.regimen === 'IRPF' ? 'IRPF, persona física' : 'Impuesto sobre Sociedades'}) sobre {euros(r.base)} donados
        </caption>
        <thead>
          <tr>
            <th scope="col">Tramo</th>
            <th scope="col" className="num">Base</th>
            <th scope="col" className="num">Porcentaje</th>
            <th scope="col" className="num">Deducción</th>
          </tr>
        </thead>
        <tbody>
          {r.tramos.map((t) => (
            <tr key={t.etiqueta}>
              <th scope="row" data-label="Tramo">{t.etiqueta}</th>
              <td data-label="Base" className="num">{euros(t.base)}</td>
              <td data-label="Porcentaje" className="num">{t.porcentaje} %</td>
              <td data-label="Deducción" className="num">{euros(t.deduccion)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" data-label="Tramo">Total</th>
            <td data-label="Base" className="num">{euros(r.base)}</td>
            <td data-label="Porcentaje" className="num">{r.porcentajeEfectivo.toLocaleString('es-ES')} %</td>
            <td data-label="Deducción" className="num"><strong>{euros(r.deduccionTotal)}</strong></td>
          </tr>
        </tfoot>
      </table>
      {r.regimen === 'IRPF' && <BarraTramo80 base={r.base} />}
    </div>
  );
}
