// Estructura accesible y enrutado · REQ-14.6, REQ-14.8, REQ-17.1
import { useEffect, type MouseEvent } from 'react';
import { BarraAccesibilidad } from './components/BarraAccesibilidad';
import { Cabecera } from './components/Cabecera';
import { PiePagina } from './components/PiePagina';
import { AccesoGestion } from './pages/gestion/AccesoGestion';
import { CertificadosGestion } from './pages/gestion/CertificadosGestion';
import { CuadroMando } from './pages/gestion/CuadroMando';
import { DetalleDonante } from './pages/gestion/DetalleDonante';
import { Donaciones } from './pages/gestion/Donaciones';
import { Donantes, NuevoDonante } from './pages/gestion/Donantes';
import { FichaEntidad } from './pages/gestion/FichaEntidad';
import { LayoutGestion } from './pages/gestion/LayoutGestion';
import { Modelo182 } from './pages/gestion/Modelo182';
import { SimuladorGestion } from './pages/gestion/SimuladorGestion';
import { CertificadoAnual, CertificadoIndividual } from './pages/publico/Certificados';
import { Donar } from './pages/publico/Donar';
import { Impacto } from './pages/publico/Impacto';
import { Inicio } from './pages/publico/Inicio';
import { AvisoLegal, NoEncontrada, Privacidad } from './pages/publico/Legal';
import { MisDatos } from './pages/publico/MisDatos';
import { Simulador } from './pages/publico/Simulador';
import { segmentos, useRuta } from './router';
import { useApp } from './state/AppContext';
import { useAvisos } from './state/Avisos';

function PantallaGestion({ s }: { s: string[] }) {
  let contenido;
  switch (s[0]) {
    case undefined: contenido = <CuadroMando />; break;
    case 'entidad': contenido = <FichaEntidad />; break;
    case 'donantes': contenido = s[1] === 'nuevo' ? <NuevoDonante /> : s[1] ? <DetalleDonante id={s[1]} /> : <Donantes />; break;
    case 'donaciones': contenido = <Donaciones />; break;
    case 'certificados': contenido = <CertificadosGestion />; break;
    case 'modelo-182': contenido = <Modelo182 />; break;
    case 'simulador': contenido = <SimuladorGestion />; break;
    default: contenido = <NoEncontrada />;
  }
  return (
    <AccesoGestion>
      <LayoutGestion>{contenido}</LayoutGestion>
    </AccesoGestion>
  );
}

function Pantalla({ ruta }: { ruta: string }) {
  const s = segmentos(ruta);
  switch (s[0]) {
    case undefined: return <Inicio />;
    case 'donar': return <Donar />;
    case 'certificado': return <CertificadoIndividual donacionId={s[1] ?? ''} />;
    case 'certificado-anual': return <CertificadoAnual donanteId={s[1] ?? ''} anio={Number(s[2])} />;
    case 'mis-datos': return <MisDatos />;
    case 'impacto': return <Impacto />;
    case 'simulador': return <Simulador />;
    case 'aviso-legal': return <AvisoLegal />;
    case 'privacidad': return <Privacidad />;
    case 'gestion': return <PantallaGestion s={s.slice(1)} />;
    default: return <NoEncontrada />;
  }
}

function saltarAlContenido(e: MouseEvent<HTMLAnchorElement>) {
  // Evita cambiar el hash (lo usa el enrutador) y mueve el foco al <main>.
  e.preventDefault();
  const main = document.getElementById('contenido-principal');
  main?.focus();
  main?.scrollIntoView();
}

export function App() {
  const ruta = useRuta();
  const { origenCarga } = useApp();
  const { anunciar } = useAvisos();

  useEffect(() => {
    if (origenCarga === 'recuperado') anunciar('Los datos guardados no eran válidos y se han cargado los datos de demostración.', 'info');
  }, [origenCarga, anunciar]);

  return (
    <>
      <a href="#contenido-principal" className="saltar-contenido" onClick={saltarAlContenido}>
        Saltar al contenido principal
      </a>
      <BarraAccesibilidad />
      <Cabecera />
      <main id="contenido-principal" tabIndex={-1} className="contenedor principal">
        <Pantalla key={ruta} ruta={ruta} />
      </main>
      <PiePagina />
    </>
  );
}
