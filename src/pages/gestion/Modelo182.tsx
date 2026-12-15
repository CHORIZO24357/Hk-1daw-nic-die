// Vista previa y exportación CSV para el Modelo 182 · REQ-12
import { useState } from 'react';
import { CampoSelect } from '../../components/Campos';
import { NifEnmascarado } from '../../components/NifEnmascarado';
import { Pagina } from '../../components/Pagina';
import { ANIOS_FISCALES } from '../../domain/fiscal';
import { euros } from '../../domain/formato';
import { COLUMNAS_182, filasACsv, generarFilas182, nombreArchivo182 } from '../../domain/modelo182';
import { descargarTexto } from '../../services/descargas';
import { useApp } from '../../state/AppContext';
import { useAvisos } from '../../state/Avisos';

export function Modelo182() {
  const { estado } = useApp();
  const { anunciar } = useAvisos();
  const [anio, setAnio] = useState(2026);
  const r = generarFilas182(estado, anio);

  const descargar = () => {
    const nombre = nombreArchivo182(anio, estado.entidad.nif);
    descargarTexto(nombre, filasACsv(r.filas), 'text/csv;charset=utf-8');
    anunciar(`Descargado ${nombre} con ${r.filas.length} registros.`);
  };

  return (
    <Pagina
      titulo="Exportación Modelo 182"
      entradilla={
        <p>
          Declaración informativa de donativos que {estado.entidad.marca} presenta a la Agencia Tributaria antes del 31 de enero del año siguiente.
          Agrega las donaciones confirmadas por donante y ejercicio.
        </p>
      }
    >
      <div className="barra-herramientas">
        <CampoSelect id="m182-anio" etiqueta="Ejercicio fiscal" valor={String(anio)} onCambio={(v) => setAnio(Number(v))} requerido opciones={ANIOS_FISCALES.map((a) => ({ valor: String(a), texto: String(a) }))} />
        <button type="button" className="boton boton--primario" onClick={descargar} disabled={r.filas.length === 0}>
          <span aria-hidden="true">⬇ </span>Descargar CSV
        </button>
      </div>

      <dl className="kpis kpis--3" aria-live="polite">
        <div className="kpi"><dt>Registros</dt><dd>{r.filas.length}</dd></div>
        <div className="kpi"><dt>Importe total declarado</dt><dd>{euros(r.totalImporte)}</dd></div>
        <div className="kpi"><dt>Plazo de presentación</dt><dd>31/01/{anio + 1}</dd></div>
      </dl>
      {r.excluidasAnonimizadas > 0 && (
        <p className="aviso-alerta">
          {r.excluidasAnonimizadas} donaciones de personas anonimizadas no se incluyen porque no tienen NIF. Revisa el caso antes de presentar el modelo.
        </p>
      )}

      <table className="tabla tabla-responsive tabla--182">
        <caption>Vista previa {anio} · formato CSV con separador «;», UTF-8 con BOM y decimales con coma</caption>
        <thead>
          <tr>
            <th scope="col">NIF donante</th>
            <th scope="col">Apellidos y nombre / Razón social</th>
            <th scope="col">Provincia</th>
            <th scope="col">Clave</th>
            <th scope="col" className="num">Importe</th>
            <th scope="col">Recurrencia</th>
            <th scope="col">% deducción</th>
            <th scope="col" className="num">Deducción estimada</th>
          </tr>
        </thead>
        <tbody>
          {r.filas.map((f) => (
            <tr key={f.nifDonante}>
              <td data-label="NIF donante"><NifEnmascarado nif={f.nifDonante} nombre={f.nombre} /></td>
              <th scope="row" data-label="Nombre">{f.nombre}</th>
              <td data-label="Provincia">{f.codigoProvincia}</td>
              <td data-label="Clave">{f.clave}</td>
              <td data-label="Importe" className="num">{euros(f.importeTotal)}</td>
              <td data-label="Recurrencia">{f.recurrencia}</td>
              <td data-label="% deducción">{f.porcentaje}{f.tipo === 'juridica' ? ' (IS)' : ''}</td>
              <td data-label="Deducción estimada" className="num">{euros(f.deduccionEstimada)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <details className="tarjeta">
        <summary>Columnas del fichero CSV</summary>
        <p className="nif">{COLUMNAS_182.join(' ; ')}</p>
        <p className="nota">NIF declarante: {estado.entidad.nif}. Clave A: donativos del art. 17 de la Ley 49/2002. Recurrencia S/N según histórico de los dos ejercicios anteriores.</p>
      </details>
    </Pagina>
  );
}
