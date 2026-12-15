// Simulador de deducción IRPF/IS con detección de recurrencia y «¿y si dono más?» · REQ-11
import { useId, useState } from 'react';
import { ANIOS_FISCALES, calcularDeduccion, deduccionDeDonante, explicarRecurrencia } from '../domain/fiscal';
import { euros, parsearImporte } from '../domain/formato';
import type { Donante, TipoPersona } from '../domain/tipos';
import { useApp } from '../state/AppContext';
import { Casilla, CampoSelect, CampoTexto, GrupoRadio } from './Campos';
import { DesgloseDeduccion } from './DesgloseDeduccion';
import { TextoFacil } from './TextoFacil';

interface Props {
  donantes: Donante[];
  donanteInicialId?: string;
  permitirManual?: boolean;
  /** Si se muestra el nombre completo en el selector (gestión) o solo la persona identificada. */
  etiquetaSelector?: string;
}

function Limites({ tipo }: { tipo: TipoPersona }) {
  return (
    <p className="nota">
      <TextoFacil facil="Es un cálculo aproximado. Hacienda hace el cálculo final.">
        Estimación orientativa de la deducción estatal (arts. 19 y 20 de la Ley 49/2002, redacción del RDL 6/2023).{' '}
        {tipo === 'juridica'
          ? 'En el Impuesto sobre Sociedades la base de la deducción no puede superar el 15 % de la base imponible.'
          : 'En el IRPF la base de la deducción no puede superar el 10 % de tu base liquidable. Algunas comunidades autónomas añaden deducciones propias.'}
      </TextoFacil>
    </p>
  );
}

export function SimuladorIRPF({ donantes, donanteInicialId, permitirManual = false, etiquetaSelector = 'Persona donante' }: Props) {
  const { estado } = useApp();
  const id = useId();
  const activos = donantes.filter((d) => !d.anonimizado);
  const [modo, setModo] = useState<'donante' | 'manual'>(activos.length ? 'donante' : 'manual');
  const [donanteId, setDonanteId] = useState(donanteInicialId ?? activos[0]?.id ?? '');
  const [anio, setAnio] = useState<number>(2026);
  const [extra, setExtra] = useState('');
  const [importeManual, setImporteManual] = useState('300');
  const [tipoManual, setTipoManual] = useState<TipoPersona>('fisica');
  const [recurrenteManual, setRecurrenteManual] = useState(false);

  const extraNum = parsearImporte(extra || '0');
  const errorExtra = extra && Number.isNaN(extraNum) ? 'Escribe un importe válido, por ejemplo 50 o 50,25.' : undefined;
  const donante = activos.find((d) => d.id === donanteId);

  return (
    <div className="simulador pila">
      {permitirManual && activos.length > 0 && (
        <GrupoRadio
          id={`${id}-modo`}
          leyenda="¿Cómo quieres simular?"
          valor={modo}
          onCambio={(v) => setModo(v as 'donante' | 'manual')}
          enLinea
          opciones={[
            { valor: 'donante', texto: 'Con mis donaciones registradas' },
            { valor: 'manual', texto: 'Con un importe libre' },
          ]}
        />
      )}

      {modo === 'donante' && donante ? (
        (() => {
          const actual = deduccionDeDonante(estado, donante.id, anio);
          const simulado = extraNum > 0 && !errorExtra ? deduccionDeDonante(estado, donante.id, anio, extraNum) : null;
          return (
            <>
              <div className="rejilla rejilla--2">
                {activos.length > 1 || !donanteInicialId ? (
                  <CampoSelect
                    id={`${id}-donante`}
                    etiqueta={etiquetaSelector}
                    valor={donanteId}
                    onCambio={setDonanteId}
                    requerido
                    opciones={activos.map((d) => ({ valor: d.id, texto: d.nombre }))}
                  />
                ) : (
                  <p className="campo"><strong>{etiquetaSelector}:</strong> {donante.nombre}</p>
                )}
                <CampoSelect
                  id={`${id}-anio`}
                  etiqueta="Ejercicio fiscal"
                  valor={String(anio)}
                  onCambio={(v) => setAnio(Number(v))}
                  requerido
                  opciones={ANIOS_FISCALES.map((a) => ({ valor: String(a), texto: String(a) }))}
                />
              </div>

              <section className="tarjeta" aria-labelledby={`${id}-hist`}>
                <h3 id={`${id}-hist`}>Histórico y recurrencia</h3>
                <table className="tabla tabla-responsive">
                  <caption className="solo-lectores">Total donado a {estado.entidad.marca} por ejercicio</caption>
                  <thead>
                    <tr>
                      {[anio - 2, anio - 1, anio].map((a) => (
                        <th key={a} scope="col" className="num">{a}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      {[anio - 2, anio - 1, anio].map((a) => (
                        <td key={a} data-label={String(a)} className="num">{euros(actual.totales[a] ?? 0)}</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
                <p>
                  <span className={`etiqueta ${actual.recurrente ? 'etiqueta--exito' : 'etiqueta--neutra'}`}>
                    <span aria-hidden="true">{actual.recurrente ? '★ ' : '○ '}</span>
                    {actual.recurrente ? 'Donante recurrente' : 'No recurrente'}
                  </span>{' '}
                  {explicarRecurrencia(actual.totales, anio)}
                </p>
              </section>

              <DesgloseDeduccion r={actual.resultado} titulo={`Tu deducción estimada en ${anio}`} />

              <section className="tarjeta tarjeta--suave" aria-labelledby={`${id}-ysi`}>
                <h3 id={`${id}-ysi`}>¿Y si donas un poco más este año?</h3>
                <CampoTexto
                  id={`${id}-extra`}
                  etiqueta="Importe adicional en euros"
                  valor={extra}
                  onCambio={setExtra}
                  inputMode="decimal"
                  placeholder="Por ejemplo, 50"
                  error={errorExtra}
                  ayuda="Escribe una cantidad para ver cuánto cambiaría tu deducción."
                />
                <div aria-live="polite" aria-atomic="true">
                  {simulado && (
                      <p className="resultado-simulacion">
                        Si donas <strong>{euros(extraNum)}</strong> más, Hacienda te devolvería{' '}
                        <strong>{euros(simulado.resultado.deduccionTotal - actual.resultado.deduccionTotal)}</strong> más.
                        Tu esfuerzo real sería de <strong>{euros(simulado.resultado.costeNeto - actual.resultado.costeNeto)}</strong>.
                        {!actual.recurrente && simulado.recurrente && (
                          <> <strong>Además pasarías a ser donante recurrente</strong> y el exceso sobre 250 € se deduciría al {donante.tipo === 'juridica' ? '50' : '45'} %.</>
                        )}
                      </p>
                  )}
                </div>
                {simulado && <DesgloseDeduccion r={simulado.resultado} titulo={`Simulación con ${euros(simulado.base)} en ${anio}`} />}
              </section>
              <Limites tipo={donante.tipo} />
            </>
          );
        })()
      ) : (
        (() => {
          const importe = parsearImporte(importeManual);
          const error = Number.isNaN(importe) || importe <= 0 ? 'Escribe un importe mayor que 0, por ejemplo 150.' : undefined;
          const r = error ? null : calcularDeduccion(importe, recurrenteManual, tipoManual);
          return (
            <>
              <div className="rejilla rejilla--2">
                <CampoTexto
                  id={`${id}-importe`}
                  etiqueta="Total que donarás este año (€)"
                  valor={importeManual}
                  onCambio={setImporteManual}
                  inputMode="decimal"
                  requerido
                  error={error}
                />
                <GrupoRadio
                  id={`${id}-tipo`}
                  leyenda="¿Quién dona?"
                  valor={tipoManual}
                  onCambio={(v) => setTipoManual(v as TipoPersona)}
                  opciones={[
                    { valor: 'fisica', texto: 'Una persona (IRPF)' },
                    { valor: 'juridica', texto: 'Una empresa (Impuesto sobre Sociedades)' },
                  ]}
                />
              </div>
              <Casilla id={`${id}-recurrente`} marcada={recurrenteManual} onCambio={setRecurrenteManual}>
                He donado a esta entidad en los dos años anteriores, con un importe igual o mayor cada año.
              </Casilla>
              <p aria-live="polite" aria-atomic="true" className="resultado-simulacion">
                {r && (
                  <>
                    Deducción estimada: <strong>{euros(r.deduccionTotal)}</strong>. Coste real neto: <strong>{euros(r.costeNeto)}</strong>.
                  </>
                )}
              </p>
              {r && <DesgloseDeduccion r={r} titulo="Resultado de la simulación" />}
              <Limites tipo={tipoManual} />
            </>
          );
        })()
      )}
    </div>
  );
}
