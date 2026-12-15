// Páginas de certificado individual y anual con control de acceso · REQ-07, REQ-08, REQ-07.3
import type { ReactNode } from 'react';
import { Pagina } from '../../components/Pagina';
import { AccionesCertificado, VistaCertificado } from '../../components/VistaCertificado';
import { crearCertificadoAnual, crearCertificadoIndividual, type ResultadoCertificado } from '../../domain/certificado';
import { hoyISO } from '../../domain/formato';
import { Enlace } from '../../router';
import { useApp } from '../../state/AppContext';
import { useSesion } from '../../state/Sesion';

function usePuedeVer(donanteId: string | undefined): boolean {
  const { donanteId: sesion, gestionDesbloqueada } = useSesion();
  return !!donanteId && (gestionDesbloqueada || sesion === donanteId);
}

function Contenido({ r, volver }: { r: ResultadoCertificado; volver: ReactNode }) {
  if (!r.ok) {
    return (
      <>
        <p className="aviso-alerta" role="alert">{r.motivo}</p>
        {volver}
      </>
    );
  }
  return (
    <>
      <p className="no-imprimir nota">
        Este certificado se genera con los datos actuales de la ficha de la entidad. Puedes imprimirlo, descargarlo en PDF o escucharlo.
      </p>
      <AccionesCertificado c={r.certificado} />
      <VistaCertificado c={r.certificado} />
      <div className="no-imprimir">{volver}</div>
    </>
  );
}

function SinPermiso() {
  return (
    <div className="aviso-alerta" role="alert">
      <h2>Identifícate para ver este certificado</h2>
      <p>El certificado contiene tu NIF completo, por eso solo puede verlo la persona donante o el equipo de gestión.</p>
      <p className="acciones">
        <Enlace a="/mis-datos" className="boton boton--primario">Identificarme en Mis datos</Enlace>
      </p>
    </div>
  );
}

function Volver() {
  const { gestionDesbloqueada } = useSesion();
  return (
    <p className="acciones">
      <Enlace a="/mis-datos" className="boton boton--secundario">Volver a Mis datos</Enlace>
      {gestionDesbloqueada && <Enlace a="/gestion/certificados" className="boton boton--secundario">Volver a Certificados (gestión)</Enlace>}
    </p>
  );
}

export function CertificadoIndividual({ donacionId }: { donacionId: string }) {
  const { estado } = useApp();
  const donacion = estado.donaciones.find((d) => d.id === donacionId);
  const puede = usePuedeVer(donacion?.donanteId);
  return (
    <Pagina titulo="Certificado de donación">
      {!donacion ? (
        <p className="aviso-alerta" role="alert">No se encuentra la donación indicada.</p>
      ) : !puede ? (
        <SinPermiso />
      ) : (
        <Contenido r={crearCertificadoIndividual(estado, donacionId, hoyISO())} volver={<Volver />} />
      )}
    </Pagina>
  );
}

export function CertificadoAnual({ donanteId, anio }: { donanteId: string; anio: number }) {
  const { estado } = useApp();
  const puede = usePuedeVer(donanteId);
  return (
    <Pagina titulo={`Certificado anual ${anio}`}>
      {!puede ? <SinPermiso /> : <Contenido r={crearCertificadoAnual(estado, donanteId, anio, hoyISO())} volver={<Volver />} />}
    </Pagina>
  );
}
