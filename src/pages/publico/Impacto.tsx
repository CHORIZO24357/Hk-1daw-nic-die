// Impacto social público (agregado, sin datos personales) + impacto personal · REQ-13.3, REQ-13.4
import { useState } from 'react';
import { CampoSelect } from '../../components/Campos';
import { GraficoBarras } from '../../components/GraficoBarras';
import { Pagina } from '../../components/Pagina';
import { TextoFacil } from '../../components/TextoFacil';
import { ANIOS_FISCALES, deduccionDeDonante } from '../../domain/fiscal';
import { euros } from '../../domain/formato';
import { calcularMetricas, EQUIVALENCIAS } from '../../domain/impacto';
import { Enlace } from '../../router';
import { useApp } from '../../state/AppContext';
import { useSesion } from '../../state/Sesion';

export function Impacto() {
  const { estado } = useApp();
  const { donanteId } = useSesion();
  const [anio, setAnio] = useState(2026);
  const m = calcularMetricas(estado, anio);
  const donante = estado.donantes.find((d) => d.id === donanteId && !d.anonimizado);
  const personal = donante ? deduccionDeDonante(estado, donante.id, anio) : null;

  return (
    <Pagina
      titulo="Nuestro impacto"
      entradilla={
        <p>
          <TextoFacil facil="Mira lo que conseguimos gracias a tu ayuda.">
            Lo que conseguimos juntos, en cifras claras. Datos agregados: aquí no aparece ningún dato personal.
          </TextoFacil>
        </p>
      }
    >
      <CampoSelect id="impacto-anio" etiqueta="Ejercicio" valor={String(anio)} onCambio={(v) => setAnio(Number(v))} requerido opciones={ANIOS_FISCALES.map((a) => ({ valor: String(a), texto: String(a) }))} />

      {personal && donante && (
        <section className="tarjeta tarjeta--exito" aria-labelledby="impacto-personal">
          <h2 id="impacto-personal">Tu impacto en {anio}, {donante.nombre.split(' ')[0]}</h2>
          {personal.base > 0 ? (
            <dl className="kpis kpis--3">
              <div className="kpi"><dt>Has donado</dt><dd>{euros(personal.base)}</dd></div>
              <div className="kpi"><dt>Equivale a</dt><dd>{Math.floor(personal.base / EQUIVALENCIAS.cestaBasica.coste)} <span className="kpi__unidad">cestas básicas</span></dd></div>
              <div className="kpi"><dt>Te devuelve Hacienda</dt><dd>{euros(personal.resultado.deduccionTotal)}</dd></div>
            </dl>
          ) : (
            <p>No tienes donaciones en {anio}. <Enlace a="/donar">Haz una donación</Enlace>.</p>
          )}
        </section>
      )}

      <section aria-labelledby="impacto-cifras" className="seccion">
        <h2 id="impacto-cifras">Cifras de {anio}</h2>
        <dl className="kpis">
          <div className="kpi kpi--destacado"><dt>Recaudado</dt><dd>{euros(m.totalRecaudado)}</dd></div>
          <div className="kpi"><dt>Donaciones</dt><dd>{m.numDonaciones}</dd></div>
          <div className="kpi"><dt>Personas y empresas donantes</dt><dd>{m.numDonantes}</dd></div>
          <div className="kpi"><dt>Cuotas periódicas activas</dt><dd>{m.cuotasActivas}</dd></div>
        </dl>
      </section>

      <section aria-labelledby="impacto-equivale" className="seccion">
        <h2 id="impacto-equivale">¿Qué significa?</h2>
        <ul className="tarjetas-ejemplo">
          <li className="tarjeta tarjeta--ejemplo">
            <p className="tarjeta-ejemplo__importe"><strong>{m.cestas}</strong></p>
            <p>{EQUIVALENCIAS.cestaBasica.texto}</p>
          </li>
          <li className="tarjeta tarjeta--ejemplo">
            <p className="tarjeta-ejemplo__importe"><strong>{m.horas}</strong></p>
            <p>{EQUIVALENCIAS.horaAcompanamiento.texto}</p>
          </li>
          <li className="tarjeta tarjeta--ejemplo">
            <p className="tarjeta-ejemplo__importe"><strong>{euros(m.deduccionesEstimadas)}</strong></p>
            <p>devueltos por Hacienda a quienes donaron (estimación)</p>
          </li>
        </ul>
        <p className="nota">Equivalencias ilustrativas: {euros(EQUIVALENCIAS.cestaBasica.coste)} por cesta semanal y {euros(EQUIVALENCIAS.horaAcompanamiento.coste)} por hora de acompañamiento.</p>
      </section>

      <section aria-labelledby="impacto-graficos" className="seccion">
        <h2 id="impacto-graficos">Evolución</h2>
        <div className="rejilla rejilla--2">
          <GraficoBarras titulo="Recaudación por año" datos={m.porAnio} formato={euros} />
          <GraficoBarras titulo={`Recaudación por mes en ${anio}`} datos={m.porMes} formato={euros} />
        </div>
      </section>
    </Pagina>
  );
}
