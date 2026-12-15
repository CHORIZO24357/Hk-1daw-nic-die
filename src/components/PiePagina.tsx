// Pie con textos legales en todas las vistas · REQ-17.1, REQ-21.3
import { Enlace } from '../router';
import { useApp } from '../state/AppContext';
import { BotonRestaurarDemo } from './BotonRestaurarDemo';

export function PiePagina() {
  const { entidad } = useApp().estado;
  return (
    <footer className="pie no-imprimir">
      <div className="contenedor pie__interior">
        <section aria-labelledby="pie-entidad">
          <h2 id="pie-entidad" className="pie__titulo">{entidad.denominacion}</h2>
          <p>NIF {entidad.nif}</p>
          <p>{entidad.domicilio.direccion}, {entidad.domicilio.codigoPostal} {entidad.domicilio.localidad}</p>
          <p>
            <a href={`mailto:${entidad.email}`}>{entidad.email}</a> · <a href={`tel:${entidad.telefono.replace(/\s/g, '')}`}>{entidad.telefono}</a>
          </p>
        </section>
        <nav aria-label="Información legal">
          <h2 className="pie__titulo">Información legal</h2>
          <ul className="pie__lista">
            <li><Enlace a="/aviso-legal">Aviso legal</Enlace></li>
            <li><Enlace a="/privacidad">Política de privacidad</Enlace></li>
            <li><Enlace a="/mis-datos">Ejercer mis derechos (Mis datos)</Enlace></li>
          </ul>
          <p className="pie__nota">Textos legales: borradores orientativos de demostración.</p>
        </nav>
        <section aria-labelledby="pie-demo">
          <h2 id="pie-demo" className="pie__titulo">Prototipo de demostración</h2>
          <p>Funciona 100 % en tu navegador. Todos los datos son ficticios.</p>
          <BotonRestaurarDemo clase="boton boton--claro" />
        </section>
      </div>
    </footer>
  );
}
