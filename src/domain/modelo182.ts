// Exportación para el Modelo 182 (declaración informativa de donativos) · REQ-12
import { calcularDeduccion, donacionesConfirmadas, esRecurrente, porcentajeAplicable, totalesPorAnio } from './fiscal';
import { anioDe, decimalComa } from './formato';
import { codigoProvincia } from './provincias';
import type { EstadoApp } from './tipos';

export const COLUMNAS_182 = [
  'Ejercicio',
  'NIF_Declarante',
  'NIF_Donante',
  'Apellidos_Nombre_RazonSocial',
  'Codigo_Provincia',
  'Clave',
  'Importe_Total',
  'Recurrencia',
  'Porcentaje_Deduccion_Aplicable',
  'Deduccion_Estimada_EUR',
] as const;

export interface Fila182 {
  ejercicio: number;
  nifDeclarante: string;
  nifDonante: string;
  nombre: string;
  codigoProvincia: string;
  clave: 'A';
  importeTotal: number;
  recurrencia: 'S' | 'N';
  porcentaje: string;
  deduccionEstimada: number;
  tipo: 'fisica' | 'juridica';
}

export interface Resultado182 {
  filas: Fila182[];
  excluidasAnonimizadas: number;
  totalImporte: number;
}

export function generarFilas182(estado: EstadoApp, anio: number): Resultado182 {
  const filas: Fila182[] = [];
  let excluidas = 0;
  for (const d of estado.donantes) {
    const delAnio = donacionesConfirmadas(estado.donaciones, d.id).filter((x) => anioDe(x.fecha) === anio);
    if (delAnio.length === 0) continue;
    if (d.anonimizado || !d.nif) {
      excluidas += delAnio.length;
      continue;
    }
    const totales = totalesPorAnio(estado.donaciones, d.id);
    const importe = totales[anio] ?? 0;
    const recurrente = esRecurrente(totales, anio);
    const r = calcularDeduccion(importe, recurrente, d.tipo);
    filas.push({
      ejercicio: anio,
      nifDeclarante: estado.entidad.nif,
      nifDonante: d.nif,
      nombre: d.nombre.toUpperCase(),
      codigoProvincia: codigoProvincia(d.domicilio.codigoPostal),
      clave: 'A',
      importeTotal: importe,
      recurrencia: recurrente ? 'S' : 'N',
      porcentaje: porcentajeAplicable(r),
      deduccionEstimada: r.deduccionTotal,
      tipo: d.tipo,
    });
  }
  filas.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const totalImporte = Math.round(filas.reduce((s, f) => s + f.importeTotal * 100, 0)) / 100;
  return { filas, excluidasAnonimizadas: excluidas, totalImporte };
}

/** Escapa un campo CSV y neutraliza la inyección de fórmulas en hojas de cálculo. */
export function escaparCampo(valor: string): string {
  let v = valor;
  if (/^[=+\-@\t\r]/.test(v)) v = `'${v}`;
  if (/[";\r\n]/.test(v)) v = `"${v.replace(/"/g, '""')}"`;
  return v;
}

export const BOM = '\uFEFF';

export function filasACsv(filas: Fila182[]): string {
  const lineas = [COLUMNAS_182.join(';')];
  for (const f of filas) {
    lineas.push(
      [
        String(f.ejercicio),
        f.nifDeclarante,
        f.nifDonante,
        f.nombre,
        f.codigoProvincia,
        f.clave,
        decimalComa(f.importeTotal),
        f.recurrencia,
        f.porcentaje,
        decimalComa(f.deduccionEstimada),
      ].map(escaparCampo).join(';'),
    );
  }
  return BOM + lineas.join('\r\n') + '\r\n';
}

export function nombreArchivo182(anio: number, nifDeclarante: string): string {
  return `Modelo182_${anio}_${nifDeclarante}.csv`;
}
