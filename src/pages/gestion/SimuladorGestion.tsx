// Simulador con cualquier donante del sistema · REQ-11.2
import { Pagina } from '../../components/Pagina';
import { SimuladorIRPF } from '../../components/SimuladorIRPF';
import { useApp } from '../../state/AppContext';

export function SimuladorGestion() {
  const { estado } = useApp();
  const donantes = [...estado.donantes].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  return (
    <Pagina titulo="Simulador de deducción" entradilla={<p>Elige una persona donante: la recurrencia se detecta automáticamente con su histórico 2024–2026.</p>}>
      <section aria-labelledby="sg-titulo" className="seccion">
        <h2 id="sg-titulo">Simulación</h2>
        <SimuladorIRPF donantes={donantes} permitirManual />
      </section>
    </Pagina>
  );
}
