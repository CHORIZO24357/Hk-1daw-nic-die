// Información básica de protección de datos (primera capa) · REQ-04.1
import { Enlace } from '../router';
import { useApp } from '../state/AppContext';
import { TextoFacil } from './TextoFacil';

export function InfoProteccionDatos() {
  const { entidad } = useApp().estado;
  return (
    <section className="info-rgpd" aria-labelledby="info-rgpd-titulo">
      <h3 id="info-rgpd-titulo" className="info-rgpd__titulo">Información básica sobre protección de datos</h3>
      <TextoFacil
        facil={
          <ul className="info-rgpd__lista">
            <li>Tus datos los guarda <strong>{entidad.marca}</strong>.</li>
            <li>Los usamos solo para tu donación y tu certificado para Hacienda.</li>
            <li>Hacienda recibe tus datos porque lo pide la ley.</li>
            <li>Puedes ver, cambiar o borrar tus datos en «Mis datos».</li>
          </ul>
        }
      >
        <dl className="info-rgpd__lista">
          <div><dt>Responsable</dt><dd>{entidad.denominacion} (NIF {entidad.nif}).</dd></div>
          <div><dt>Finalidad</dt><dd>Gestionar tu donación, emitir tu certificado fiscal y presentar la declaración informativa (Modelo 182).</dd></div>
          <div><dt>Legitimación</dt><dd>Tu consentimiento (art. 6.1.a RGPD) y el cumplimiento de obligaciones fiscales (art. 6.1.c RGPD).</dd></div>
          <div><dt>Destinatarios</dt><dd>Agencia Tributaria, por obligación legal. No hay transferencias internacionales.</dd></div>
          <div><dt>Derechos</dt><dd>Acceso, rectificación, supresión, limitación, portabilidad y oposición desde <Enlace a="/mis-datos">Mis datos</Enlace>.</dd></div>
          <div><dt>Más información</dt><dd><Enlace a="/privacidad">Política de privacidad</Enlace> (borrador orientativo).</dd></div>
        </dl>
      </TextoFacil>
    </section>
  );
}
