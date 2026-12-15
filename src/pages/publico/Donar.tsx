// Flujo de la persona donante: identificarse/registrarse → donar → certificado · REQ-06
import { useState } from 'react';
import { GrupoRadio } from '../../components/Campos';
import { DesgloseDeduccion } from '../../components/DesgloseDeduccion';
import { FormularioDonacion } from '../../components/FormularioDonacion';
import { FormularioDonante } from '../../components/FormularioDonante';
import { Identificacion } from '../../components/Identificacion';
import { Pagina } from '../../components/Pagina';
import { TextoFacil } from '../../components/TextoFacil';
import { AccionesCertificado } from '../../components/VistaCertificado';
import { crearCertificadoIndividual } from '../../domain/certificado';
import { deduccionDeDonante } from '../../domain/fiscal';
import { anioDe, euros, fechaLarga, hoyISO } from '../../domain/formato';
import { EQUIVALENCIAS } from '../../domain/impacto';
import type { Donacion } from '../../domain/tipos';
import { FORMAS_PAGO } from '../../domain/tipos';
import { Enlace } from '../../router';
import { useApp } from '../../state/AppContext';
import { useAvisos } from '../../state/Avisos';
import { useSesion } from '../../state/Sesion';

type Paso = 1 | 2 | 3;
const NOMBRES_PASOS = ['Tus datos', 'Tu donación', 'Tu certificado'];

function IndicadorPasos({ paso }: { paso: Paso }) {
  return (
    <ol className="indicador-pasos" aria-label="Progreso de la donación">
      {NOMBRES_PASOS.map((n, i) => {
        const num = (i + 1) as Paso;
        const estado = num < paso ? 'completado' : num === paso ? 'actual' : 'pendiente';
        return (
          <li key={n} className={`indicador-pasos__paso indicador-pasos__paso--${estado}`} aria-current={num === paso ? 'step' : undefined}>
            <span className="indicador-pasos__numero" aria-hidden="true">{num < paso ? '✔' : num}</span>
            <span>{n}<span className="solo-lectores"> ({estado})</span></span>
          </li>
        );
      })}
    </ol>
  );
}

export function Donar() {
  const { estado } = useApp();
  const { donanteId, cerrarSesionDonante, identificarDonante } = useSesion();
  const { anunciar } = useAvisos();
  const donante = estado.donantes.find((d) => d.id === donanteId && !d.anonimizado);
  const [donacion, setDonacion] = useState<Donacion | null>(null);
  const [yaDonante, setYaDonante] = useState<'si' | 'no'>('si');
  const paso: Paso = donacion ? 3 : donante ? 2 : 1;
  const marca = estado.entidad.marca;
  const titulos = { 1: `Quiero donar a ${marca}`, 2: 'Elige tu donación', 3: '¡Gracias por tu donación!' } as const;

  return (
    <Pagina titulo={titulos[paso]}>
      <IndicadorPasos paso={paso} />

      {paso === 1 && (
        <section aria-labelledby="paso1-titulo" className="pila">
          <h2 id="paso1-titulo">Paso 1 de 3: tus datos</h2>
          <p>
            <TextoFacil facil="Necesitamos saber quién eres para hacer tu certificado.">
              Para emitir tu certificado fiscal necesitamos identificarte. Si ya has donado antes, entra con tu NIF y tu código postal.
            </TextoFacil>
          </p>
          <GrupoRadio
            id="ya-donante"
            leyenda={`¿Has donado antes a ${marca}?`}
            valor={yaDonante}
            onCambio={(v) => setYaDonante(v as 'si' | 'no')}
            enLinea
            opciones={[
              { valor: 'si', texto: 'Sí, ya estoy registrada/o' },
              { valor: 'no', texto: 'No, es mi primera vez' },
            ]}
          />
          {yaDonante === 'si' ? (
            <div className="tarjeta">
              <h3>Identifícate</h3>
              <Identificacion onIdentificado={(d) => anunciar(`Hola, ${d.nombre}. Ya puedes elegir tu donación.`)} />
            </div>
          ) : (
            <div className="tarjeta">
              <h3>Regístrate en un minuto</h3>
              <FormularioDonante
                textoBoton="Guardar y continuar"
                onGuardado={(d) => {
                  // El alta identifica a la persona en esta sesión.
                  identificarDonante(d.id);
                  anunciar(`Datos guardados. Bienvenida/o, ${d.nombre}.`);
                }}
              />
            </div>
          )}
        </section>
      )}

      {paso === 2 && donante && (
        <section aria-labelledby="paso2-titulo" className="pila">
          <h2 id="paso2-titulo">Paso 2 de 3: tu donación</h2>
          <p>
            Donas como <strong>{donante.nombre}</strong>.{' '}
            <button type="button" className="boton-enlace" onClick={cerrarSesionDonante}>No soy yo, cambiar de persona</button>
          </p>
          <div className="tarjeta">
            <FormularioDonacion
              modo="donante"
              donanteId={donante.id}
              onRegistrada={(d) => {
                setDonacion(d);
                anunciar(`Donación de ${euros(d.importe)} registrada. Tu certificado está listo.`);
              }}
            />
          </div>
        </section>
      )}

      {paso === 3 && donacion && donante && <Confirmacion donacion={donacion} />}
    </Pagina>
  );
}

function Confirmacion({ donacion }: { donacion: Donacion }) {
  const { estado } = useApp();
  const r = crearCertificadoIndividual(estado, donacion.id, hoyISO());
  const anio = anioDe(donacion.fecha);
  const ded = deduccionDeDonante(estado, donacion.donanteId, anio);
  const cestas = Math.floor(donacion.importe / EQUIVALENCIAS.cestaBasica.coste);
  const horas = Math.floor(donacion.importe / EQUIVALENCIAS.horaAcompanamiento.coste);

  return (
    <section aria-labelledby="paso3-titulo" className="pila">
      <h2 id="paso3-titulo">Paso 3 de 3: descarga tu certificado</h2>
      <div className="tarjeta tarjeta--exito">
        <p className="confirmacion__importe">
          Has donado <strong>{euros(donacion.importe)}</strong> el {fechaLarga(donacion.fecha)} con {FORMAS_PAGO[donacion.formaPago].toLowerCase()}.
        </p>
        <p>Código de certificado: <strong className="nif">{donacion.codigoCertificado}</strong></p>
        {donacion.modalidad === 'periodica' && <p>Has activado una cuota periódica. Puedes pausarla cuando quieras desde «Mis datos».</p>}
      </div>

      {r.ok ? (
        <>
          <AccionesCertificado c={r.certificado} />
          <p>
            <Enlace a={`/certificado/${donacion.id}`} className="boton boton--secundario">Ver el certificado en pantalla</Enlace>
          </p>
        </>
      ) : (
        <p className="aviso-alerta" role="alert">{r.motivo}</p>
      )}

      <section aria-labelledby="impacto-donacion" className="tarjeta">
        <h3 id="impacto-donacion">Tu impacto</h3>
        <p>
          <TextoFacil facil="Tu ayuda sirve para dar comida y compañía a quien lo necesita.">
            Tu donación equivale aproximadamente a {cestas > 0 ? `${cestas} ${EQUIVALENCIAS.cestaBasica.texto}` : `${horas} ${EQUIVALENCIAS.horaAcompanamiento.texto}`}.
          </TextoFacil>
        </p>
        <DesgloseDeduccion r={ded.resultado} titulo={`Tu deducción estimada en ${anio} (todas tus donaciones del año)`} />
        <p className="acciones">
          <Enlace a="/impacto" className="boton boton--secundario">Ver el impacto de toda la comunidad</Enlace>
          <Enlace a="/mis-datos" className="boton boton--secundario">Ir a Mis datos y certificados</Enlace>
        </p>
      </section>
    </section>
  );
}
