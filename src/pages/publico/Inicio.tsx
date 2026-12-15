// Página pública generada a partir de la ficha de la entidad · REQ-02
import { Logo } from '../../components/Logo';
import { TextoFacil } from '../../components/TextoFacil';
import { calcularDeduccion } from '../../domain/fiscal';
import { euros } from '../../domain/formato';
import { calcularMetricas, EQUIVALENCIAS } from '../../domain/impacto';
import { Enlace } from '../../router';
import { useApp } from '../../state/AppContext';
import { useEnfoqueTitulo } from '../../components/Pagina';

const PASOS = [
  { n: 1, titulo: 'Conoce Vida Única', texto: 'Quiénes somos, qué hacemos y cómo contactar (lo tienes en esta página).', facil: 'Mira quiénes somos.', a: '' },
  { n: 2, titulo: 'Dona', texto: 'Regístrate en un minuto o identifícate, y elige cuánto y cómo donar.', facil: 'Escribe tus datos y elige cuánto donar.', a: '/donar' },
  { n: 3, titulo: 'Descarga tu certificado', texto: 'Al instante, en pantalla y en PDF, listo para tu declaración de la renta.', facil: 'Descarga el papel para Hacienda.', a: '/mis-datos' },
  { n: 4, titulo: 'Mira tu impacto', texto: 'Lo que hemos logrado juntos y cuánto te devuelve Hacienda.', facil: 'Mira lo que consigue tu ayuda.', a: '/impacto' },
];

export function Inicio() {
  const { estado } = useApp();
  const { entidad } = estado;
  const m = calcularMetricas(estado, 2026);
  const ejemplos = [50, 150, 300].map((i) => ({ i, r: calcularDeduccion(i, false) }));

  const h1 = useEnfoqueTitulo('Dona y descarga tu certificado fiscal');

  return (
    <div className="pagina inicio">
      <section className="hero" aria-labelledby="titulo-inicio">
        <div className="hero__logo">
          <Logo entidad={entidad} tamano={112} />
        </div>
        <div className="hero__texto">
          <h1 id="titulo-inicio" ref={h1} tabIndex={-1} className="pagina__titulo">
            {entidad.marca}
            <span className="hero__subtitulo">Cada persona merece un proyecto de vida digno</span>
          </h1>
          <p id="mision" className="hero__mision">
            <TextoFacil facil="Ayudamos a personas y familias que lo están pasando mal. Les damos apoyo, comida y compañía.">
              {entidad.mision}
            </TextoFacil>
          </p>
          {entidad.acogidaLey49 && (
            <p className="etiqueta etiqueta--exito">
              <span aria-hidden="true">✔ </span>Entidad acogida a la Ley 49/2002: tu donación desgrava
            </p>
          )}
          <div className="acciones">
            <Enlace a="/donar" className="boton boton--acento boton--grande">Quiero donar a {entidad.marca}</Enlace>
            <Enlace a="/simulador" className="boton boton--secundario boton--grande">Calcula cuánto te devuelve Hacienda</Enlace>
          </div>
        </div>
      </section>

      <section aria-labelledby="titulo-pasos" className="seccion">
        <h2 id="titulo-pasos">Un recorrido, cuatro pasos</h2>
        <ol className="pasos">
          {PASOS.map((p) => (
            <li key={p.n} className="pasos__paso">
              <span className="pasos__numero" aria-hidden="true">{p.n}</span>
              <h3 className="pasos__titulo">
                <span className="solo-lectores">Paso {p.n}: </span>
                {p.a ? <Enlace a={p.a}>{p.titulo}</Enlace> : p.titulo}
              </h3>
              <p><TextoFacil facil={p.facil}>{p.texto}</TextoFacil></p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="titulo-coste" className="seccion">
        <h2 id="titulo-coste">Lo que te cuesta de verdad donar</h2>
        <p>
          <TextoFacil facil="Si donas, Hacienda te devuelve una parte. Por los primeros 250 € te devuelve 80 céntimos de cada euro.">
            Gracias a la Ley 49/2002, en tu declaración de la renta te deduces el 80 % de los primeros 250 € y el 40 % del resto
            (45 % si llevas tres años donando igual o más).
          </TextoFacil>
        </p>
        <ul className="tarjetas-ejemplo">
          {ejemplos.map(({ i, r }) => (
            <li key={i} className="tarjeta tarjeta--ejemplo">
              <p className="tarjeta-ejemplo__importe">Si donas <strong>{euros(i)}</strong></p>
              <p>Hacienda te devuelve <strong>{euros(r.deduccionTotal)}</strong></p>
              <p className="tarjeta-ejemplo__coste">Te cuesta solo <strong>{euros(r.costeNeto)}</strong></p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="titulo-impacto" className="seccion">
        <h2 id="titulo-impacto">Lo que hemos logrado juntos en 2026</h2>
        <dl className="kpis kpis--3">
          <div className="kpi"><dt>Recaudado</dt><dd>{euros(m.totalRecaudado)}</dd></div>
          <div className="kpi"><dt>Personas y empresas donantes</dt><dd>{m.numDonantes}</dd></div>
          <div className="kpi"><dt>Equivale a</dt><dd>{m.cestas} <span className="kpi__unidad">{EQUIVALENCIAS.cestaBasica.texto}</span></dd></div>
        </dl>
        <p><Enlace a="/impacto">Ver todo nuestro impacto</Enlace></p>
      </section>

      <section aria-labelledby="titulo-contacto" className="seccion">
        <h2 id="titulo-contacto">Contacto</h2>
        <address className="contacto">
          <p><strong>{entidad.denominacion}</strong> · NIF {entidad.nif}</p>
          <p>{entidad.domicilio.direccion}, {entidad.domicilio.codigoPostal} {entidad.domicilio.localidad} ({entidad.domicilio.provincia})</p>
          <p>
            Email: <a href={`mailto:${entidad.email}`}>{entidad.email}</a> · Teléfono: <a href={`tel:${entidad.telefono.replace(/\s/g, '')}`}>{entidad.telefono}</a>
          </p>
        </address>
      </section>
    </div>
  );
}
