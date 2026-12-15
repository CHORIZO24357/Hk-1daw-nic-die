// Certificado imprimible (art. 24 Ley 49/2002) y sus acciones · REQ-07, REQ-08, REQ-09, REQ-15.5
import { useState } from 'react';
import type { DatosCertificado } from '../domain/certificado';
import { comprobarCamposArt24, textoPlanoCertificado } from '../domain/certificado';
import { euros, fechaCorta, fechaLarga } from '../domain/formato';
import { descargarCertificadoPdf } from '../services/pdf';
import { detener, leer, vozDisponible } from '../services/voz';
import { useAvisos } from '../state/Avisos';
import { Logo } from './Logo';

export function VistaCertificado({ c }: { c: DatosCertificado }) {
  const titulo = c.tipo === 'anual' ? `Certificado anual de donaciones · Ejercicio ${c.ejercicio}` : 'Certificado de donación';
  return (
    <article className="certificado" aria-labelledby="certificado-titulo" data-lectura-texto={textoPlanoCertificado(c)}>
      <header className="certificado__cabecera">
        <Logo entidad={c.entidad} tamano={64} />
        <div>
          <p className="certificado__entidad">{c.entidad.denominacion}</p>
          <p className="certificado__datos-entidad">
            NIF {c.entidad.nif} · {c.entidad.domicilio}
            <br />
            {c.entidad.email} · {c.entidad.telefono}
          </p>
        </div>
      </header>

      <h2 id="certificado-titulo" className="certificado__titulo">{titulo}</h2>
      <dl className="certificado__ref">
        <div><dt>Código de certificado</dt><dd className="nif">{c.codigo}</dd></div>
        <div><dt>Fecha de emisión</dt><dd>{fechaCorta(c.fechaEmision)}</dd></div>
        <div><dt>Ejercicio</dt><dd>{c.ejercicio}</dd></div>
      </dl>

      <p>{c.parrafos.introduccion}</p>
      <p className="certificado__certifica"><strong>CERTIFICA:</strong></p>
      <p>{c.parrafos.certifica}</p>

      <table className="tabla tabla-responsive certificado__tabla">
        <caption>{c.tipo === 'anual' ? `Detalle de las donaciones del ejercicio ${c.ejercicio}` : 'Datos de la donación'}</caption>
        <thead>
          <tr>
            <th scope="col">Fecha</th>
            <th scope="col">Forma de pago</th>
            <th scope="col">Modalidad</th>
            <th scope="col">Código</th>
            <th scope="col" className="num">Importe</th>
          </tr>
        </thead>
        <tbody>
          {c.lineas.map((l) => (
            <tr key={l.codigo}>
              <td data-label="Fecha">{fechaCorta(l.fecha)}</td>
              <td data-label="Forma de pago">{l.formaPago}</td>
              <td data-label="Modalidad">{l.modalidad}</td>
              <td data-label="Código" className="nif">{l.codigo}</td>
              <td data-label="Importe" className="num">{euros(l.importe)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan={4} data-label="">{c.tipo === 'anual' ? `Total ejercicio ${c.ejercicio}` : 'Total'}</th>
            <td data-label="Total" className="num"><strong>{euros(c.total)}</strong></td>
          </tr>
        </tfoot>
      </table>

      <p>{c.parrafos.mecenazgo}</p>
      <p>{c.parrafos.destino}</p>
      <p>{c.parrafos.irrevocable}</p>
      <p>{c.parrafos.cierre}</p>

      <footer className="certificado__firma">
        <div className="certificado__firmante">
          <div className="certificado__linea-firma" aria-hidden="true" />
          <p><strong>{c.entidad.firmanteNombre}</strong></p>
          <p>{c.entidad.firmanteCargo}</p>
          <p>Firma · {c.lugarEmision}, {fechaLarga(c.fechaEmision)}</p>
        </div>
        <div className="certificado__sello" role="img" aria-label={`Espacio para el sello de ${c.entidad.denominacion}`}>
          <span>Sello de la entidad</span>
          <span>{c.entidad.marca}</span>
        </div>
      </footer>
      <p className="certificado__pie">Documento generado localmente. Prototipo de demostración con datos ficticios.</p>
    </article>
  );
}

export function AccionesCertificado({ c }: { c: DatosCertificado }) {
  const { anunciar } = useAvisos();
  const [generando, setGenerando] = useState(false);
  const [leyendo, setLeyendo] = useState(false);
  const faltan = comprobarCamposArt24(c);

  if (faltan.length > 0) {
    return (
      <div className="aviso-alerta" role="alert">
        <h2>No se puede emitir el certificado</h2>
        <p>Faltan estos datos obligatorios del artículo 24 de la Ley 49/2002:</p>
        <ul>{faltan.map((f) => <li key={f}>{f}</li>)}</ul>
      </div>
    );
  }

  const pdf = async () => {
    setGenerando(true);
    try {
      const nombre = await descargarCertificadoPdf(c);
      anunciar(`PDF descargado: ${nombre}`);
    } catch {
      anunciar('No se pudo generar el PDF. Prueba a imprimir y guardar como PDF.', 'error');
    } finally {
      setGenerando(false);
    }
  };

  return (
    <div className="acciones no-imprimir" role="group" aria-label="Acciones del certificado">
      <button type="button" className="boton boton--primario" onClick={pdf} disabled={generando} aria-busy={generando}>
        <span aria-hidden="true">⬇ </span>{generando ? 'Generando PDF…' : 'Descargar PDF'}
      </button>
      <button type="button" className="boton boton--secundario" onClick={() => window.print()}>
        <span aria-hidden="true">🖶 </span>Imprimir
      </button>
      {vozDisponible() && (
        <button
          type="button"
          className="boton boton--secundario"
          onClick={() => {
            if (leyendo) {
              detener();
              setLeyendo(false);
            } else {
              setLeyendo(true);
              leer(textoPlanoCertificado(c), () => setLeyendo(false));
            }
          }}
        >
          <span aria-hidden="true">🔊 </span>{leyendo ? 'Detener lectura' : 'Leer certificado en voz alta'}
        </button>
      )}
    </div>
  );
}
