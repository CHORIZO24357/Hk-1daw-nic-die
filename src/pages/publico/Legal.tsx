// Aviso legal y Política de privacidad (borradores orientativos) · REQ-17
import { Pagina } from '../../components/Pagina';
import { VERSION_POLITICA } from '../../domain/rgpd';
import { Enlace } from '../../router';
import { useApp } from '../../state/AppContext';

function Borrador() {
  return (
    <p className="aviso-demo" role="note">
      <span aria-hidden="true">⚠ </span>
      <strong>Borrador orientativo de demostración.</strong> Este texto se ha redactado con ayuda de Kiro para un prototipo con
      datos ficticios. Debe revisarlo un profesional antes de usarse en una entidad real.
    </p>
  );
}

export function AvisoLegal() {
  const { entidad } = useApp().estado;
  return (
    <Pagina titulo="Aviso legal">
      <Borrador />
      <section className="texto-legal">
        <h2>1. Datos identificativos (art. 10 LSSI)</h2>
        <ul>
          <li>Titular: {entidad.denominacion}</li>
          <li>NIF: {entidad.nif}</li>
          <li>Domicilio: {entidad.domicilio.direccion}, {entidad.domicilio.codigoPostal} {entidad.domicilio.localidad} ({entidad.domicilio.provincia})</li>
          <li>Email: <a href={`mailto:${entidad.email}`}>{entidad.email}</a> · Teléfono: {entidad.telefono}</li>
          <li>Inscripción registral: Registro de Asociaciones (dato ficticio de demostración).</li>
        </ul>
        <h2>2. Objeto</h2>
        <p>Este sitio permite conocer la labor de {entidad.marca}, realizar donaciones dinerarias y obtener el certificado fiscal previsto en el artículo 24 de la Ley 49/2002.</p>
        <h2>3. Condiciones de uso</h2>
        <p>La persona usuaria se compromete a facilitar datos veraces. Las donaciones son irrevocables, sin perjuicio de las normas imperativas civiles que regulan su revocación.</p>
        <h2>4. Propiedad intelectual</h2>
        <p>El logotipo y los contenidos pertenecen a {entidad.denominacion}. El código del prototipo se publica con fines educativos.</p>
        <h2>5. Responsabilidad</h2>
        <p>Los cálculos del simulador son estimaciones orientativas y no sustituyen el asesoramiento fiscal.</p>
        <h2>6. Legislación aplicable</h2>
        <p>Legislación española. Para cualquier controversia, juzgados y tribunales del domicilio de la persona consumidora.</p>
      </section>
    </Pagina>
  );
}

export function Privacidad() {
  const { entidad } = useApp().estado;
  return (
    <Pagina titulo="Política de privacidad">
      <Borrador />
      <p className="nota">Versión vigente: <strong>{VERSION_POLITICA}</strong>. Al dar tu consentimiento guardamos esta versión y la fecha y hora.</p>
      <section className="texto-legal">
        <h2>1. Responsable del tratamiento</h2>
        <p>{entidad.denominacion}, NIF {entidad.nif}, {entidad.domicilio.direccion}, {entidad.domicilio.codigoPostal} {entidad.domicilio.localidad}. Contacto: <a href={`mailto:${entidad.email}`}>{entidad.email}</a>.</p>
        <h2>2. Datos que tratamos (minimización)</h2>
        <p>Solo los imprescindibles para el certificado fiscal y el Modelo 182: nombre y apellidos o razón social, NIF, domicilio fiscal, importes, fechas y forma de pago de las donaciones. El email es opcional. No pedimos datos bancarios: el pago de la demo es simulado.</p>
        <h2>3. Finalidades y bases jurídicas</h2>
        <ul>
          <li>Gestionar tus donaciones y emitir tus certificados: consentimiento (art. 6.1.a RGPD).</li>
          <li>Presentar la declaración informativa de donativos (Modelo 182) a la Agencia Tributaria: obligación legal (art. 6.1.c RGPD).</li>
        </ul>
        <h2>4. Destinatarios</h2>
        <p>Agencia Estatal de Administración Tributaria, por obligación legal. No se ceden datos a terceros ni hay transferencias internacionales.</p>
        <h2>5. Conservación</h2>
        <p>Mientras mantengas tu relación con la entidad y, después, durante los plazos de prescripción fiscal (4 años). Pasado ese plazo se suprimen o anonimizan.</p>
        <h2>6. Tus derechos</h2>
        <p>Acceso, rectificación, supresión, limitación, portabilidad y oposición, desde <Enlace a="/mis-datos">Mis datos</Enlace> o escribiendo a {entidad.email}. Puedes retirar tu consentimiento en cualquier momento y reclamar ante la Agencia Española de Protección de Datos (aepd.es).</p>
        <h2>7. Almacenamiento local y cookies (LSSI art. 22.2)</h2>
        <p>Este prototipo no usa cookies, analítica ni servicios externos. Guarda los datos solo en tu navegador:</p>
        <ul>
          <li><code>localStorage</code> «vidaunica:estado:v1»: datos de la demo (técnico, necesario).</li>
          <li><code>localStorage</code> «vidaunica:preferencias»: tus ajustes de accesibilidad (técnico, necesario).</li>
          <li><code>sessionStorage</code>: tu identificación y el acceso al panel; se borran al cerrar la pestaña.</li>
        </ul>
        <p>Al ser almacenamiento estrictamente necesario, no requiere consentimiento, pero te informamos de él.</p>
        <h2>8. Seguridad</h2>
        <p>Los NIF se muestran ocultos parcialmente en los listados. El acceso al panel de gestión se protege con un PIN que solo se guarda como huella SHA-256 con sal.</p>
      </section>
    </Pagina>
  );
}

export function NoEncontrada() {
  return (
    <Pagina titulo="Página no encontrada">
      <p>La dirección no existe. <Enlace a="/">Volver al inicio</Enlace>.</p>
    </Pagina>
  );
}
