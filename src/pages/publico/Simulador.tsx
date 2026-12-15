// Simulador público de deducción (solo los datos de la persona identificada) · REQ-11
import { Pagina } from '../../components/Pagina';
import { SimuladorIRPF } from '../../components/SimuladorIRPF';
import { TextoFacil } from '../../components/TextoFacil';
import { Enlace } from '../../router';
import { useApp } from '../../state/AppContext';
import { useSesion } from '../../state/Sesion';

export function Simulador() {
  const { estado } = useApp();
  const { donanteId } = useSesion();
  const donante = estado.donantes.find((d) => d.id === donanteId && !d.anonimizado);

  return (
    <Pagina
      titulo="Simulador de deducción en el IRPF"
      entradilla={
        <p>
          <TextoFacil facil="Mira cuánto dinero te devuelve Hacienda por donar.">
            Calcula cuánto te devuelve Hacienda por tus donaciones a {estado.entidad.marca}: 80 % de los primeros 250 €, 40 % del resto
            y 45 % si eres donante recurrente.
          </TextoFacil>
        </p>
      }
    >
      {!donante && (
        <p className="aviso-info">
          ¿Ya has donado? <Enlace a="/mis-datos">Identifícate</Enlace> y el simulador usará tus donaciones reales y detectará si eres
          donante recurrente.
        </p>
      )}
      <section aria-labelledby="sim-titulo" className="seccion">
        <h2 id="sim-titulo">{donante ? `Simulación para ${donante.nombre}` : 'Simulación con un importe libre'}</h2>
        <SimuladorIRPF
          key={donante?.id ?? 'manual'}
          donantes={donante ? [donante] : []}
          donanteInicialId={donante?.id}
          permitirManual
          etiquetaSelector="Persona donante"
        />
      </section>
    </Pagina>
  );
}
