// Selector de certificado anual por donante y ejercicio · REQ-08
import { useState } from 'react';
import { CampoSelect } from '../../components/Campos';
import { Pagina } from '../../components/Pagina';
import { AccionesCertificado, VistaCertificado } from '../../components/VistaCertificado';
import { crearCertificadoAnual } from '../../domain/certificado';
import { ANIOS_FISCALES, donacionesConfirmadas } from '../../domain/fiscal';
import { anioDe, euros, fechaCorta, hoyISO } from '../../domain/formato';
import { Enlace } from '../../router';
import { useApp } from '../../state/AppContext';

export function CertificadosGestion() {
  const { estado } = useApp();
  const activos = estado.donantes.filter((d) => !d.anonimizado).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const [donanteId, setDonanteId] = useState(activos[0]?.id ?? '');
  const [anio, setAnio] = useState(2026);
  const r = donanteId ? crearCertificadoAnual(estado, donanteId, anio, hoyISO()) : null;
  const individuales = donacionesConfirmadas(estado.donaciones, donanteId).filter((d) => anioDe(d.fecha) === anio);

  return (
    <Pagina titulo="Certificados" entradilla={<p>Elige persona donante y ejercicio para emitir el certificado anual (art. 24 Ley 49/2002) con todas sus donaciones del año.</p>}>
      <div className="rejilla rejilla--2 no-imprimir">
        <CampoSelect id="cg-donante" etiqueta="Persona donante" valor={donanteId} onCambio={setDonanteId} requerido opciones={activos.map((d) => ({ valor: d.id, texto: d.nombre }))} />
        <CampoSelect id="cg-anio" etiqueta="Ejercicio fiscal" valor={String(anio)} onCambio={(v) => setAnio(Number(v))} requerido opciones={ANIOS_FISCALES.map((a) => ({ valor: String(a), texto: String(a) }))} />
      </div>

      {individuales.length > 0 && (
        <details className="tarjeta no-imprimir">
          <summary>Certificados individuales de {anio} ({individuales.length})</summary>
          <ul className="lista-simple">
            {individuales.map((d) => (
              <li key={d.id}>
                <Enlace a={`/certificado/${d.id}`}>{fechaCorta(d.fecha)} · {euros(d.importe)} · {d.codigoCertificado}</Enlace>
              </li>
            ))}
          </ul>
        </details>
      )}

      <div aria-live="polite">
        {r && !r.ok && <p className="aviso-info">{r.motivo}</p>}
      </div>
      {r && r.ok && (
        <>
          <AccionesCertificado c={r.certificado} />
          <VistaCertificado c={r.certificado} />
        </>
      )}
    </Pagina>
  );
}
