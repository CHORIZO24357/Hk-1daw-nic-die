// Gráfico de barras HTML/CSS adaptable con tabla alternativa · REQ-13.2, REQ-16.4
import { useId } from 'react';
import type { Serie } from '../domain/impacto';

interface Props {
  titulo: string;
  datos: Serie[];
  formato: (n: number) => string;
  resumen?: string;
}

export function GraficoBarras({ titulo, datos, formato, resumen }: Props) {
  const id = useId();
  const max = Math.max(...datos.map((d) => d.valor), 0);
  const mayor = datos.reduce<Serie | null>((acc, d) => (!acc || d.valor > acc.valor ? d : acc), null);
  const textoResumen =
    resumen ?? (mayor && mayor.valor > 0 ? `El valor más alto corresponde a ${mayor.etiqueta}, con ${formato(mayor.valor)}.` : 'Sin datos en este periodo.');

  return (
    <figure className="grafico" aria-labelledby={`${id}-t`}>
      <figcaption id={`${id}-t`} className="grafico__titulo">{titulo}</figcaption>
      <p className="grafico__resumen">{textoResumen}</p>
      <ul className="grafico__barras" aria-label={`${titulo}: valores`}>
        {datos.map((d) => {
          const pct = max > 0 ? Math.max(2, Math.round((d.valor / max) * 100)) : 0;
          return (
            <li key={d.etiqueta} className="grafico__fila">
              <span className="grafico__etiqueta">{d.etiqueta}</span>
              <span className="grafico__pista" aria-hidden="true">
                <span className="grafico__barra" style={{ width: d.valor > 0 ? `${pct}%` : '0' }} />
              </span>
              <span className="grafico__valor">{formato(d.valor)}</span>
            </li>
          );
        })}
      </ul>
      <details className="grafico__tabla no-imprimir">
        <summary>Ver los datos en una tabla</summary>
        <table className="tabla">
          <caption className="solo-lectores">{titulo}</caption>
          <thead>
            <tr>
              <th scope="col">Periodo / categoría</th>
              <th scope="col" className="num">Importe</th>
            </tr>
          </thead>
          <tbody>
            {datos.map((d) => (
              <tr key={d.etiqueta}>
                <th scope="row">{d.etiqueta}</th>
                <td className="num">{formato(d.valor)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
