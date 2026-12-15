// REQ-12
import { describe, expect, it } from 'vitest';
import { datosDemo } from '../services/almacenamiento';
import { anonimizarDonante } from './rgpd';
import { BOM, COLUMNAS_182, escaparCampo, filasACsv, generarFilas182, nombreArchivo182 } from './modelo182';

describe('generarFilas182', () => {
  const { filas, totalImporte } = generarFilas182(datosDemo(), 2026);
  const por = (nif: string) => filas.find((f) => f.nifDonante === nif)!;

  it('agrega un registro por donante con donaciones en el ejercicio', () => {
    expect(filas).toHaveLength(7);
    expect(totalImporte).toBe(300 + 500 + 100 + 275 + 300 + 1500 + 80);
  });

  it('calcula provincia, clave, recurrencia y porcentaje', () => {
    expect(por('00000001R')).toMatchObject({ codigoProvincia: '50', clave: 'A', importeTotal: 300, recurrencia: 'S', porcentaje: '80/45', deduccionEstimada: 222.5 });
    expect(por('00000002W')).toMatchObject({ codigoProvincia: '28', recurrencia: 'N', porcentaje: '80/40', deduccionEstimada: 300 });
    expect(por('00000003A')).toMatchObject({ codigoProvincia: '08', porcentaje: '80', deduccionEstimada: 80 });
    expect(por('00000004G')).toMatchObject({ codigoProvincia: '41', recurrencia: 'N', importeTotal: 275 });
    expect(por('00000005M')).toMatchObject({ codigoProvincia: '46', recurrencia: 'N', deduccionEstimada: 220 });
    expect(por('B99999997')).toMatchObject({ tipo: 'juridica', porcentaje: '40', deduccionEstimada: 600 });
  });

  it('nombres en mayúsculas y NIF declarante de la entidad', () => {
    expect(por('00000001R').nombre).toBe('LUCÍA MARTÍN EJEMPLO');
    expect(filas.every((f) => f.nifDeclarante === 'G99999997')).toBe(true);
  });

  it('excluye a los donantes anonimizados y lo cuenta', () => {
    const estado = anonimizarDonante(datosDemo(), 'dnt-003', '2026-12-15T10:00:00Z');
    const r = generarFilas182(estado, 2026);
    expect(r.filas.find((f) => f.nifDonante === '00000003A')).toBeUndefined();
    expect(r.excluidasAnonimizadas).toBe(1);
  });

  it('no incluye donaciones anuladas', () => {
    const estado = datosDemo();
    estado.donaciones = estado.donaciones.map((d) => (d.donanteId === 'dnt-002' && d.fecha.startsWith('2026') ? { ...d, estado: 'anulada' as const } : d));
    expect(generarFilas182(estado, 2026).filas.find((f) => f.nifDonante === '00000002W')).toBeUndefined();
  });
});

describe('filasACsv', () => {
  const csv = filasACsv(generarFilas182(datosDemo(), 2026).filas);
  const lineas = csv.slice(1).trimEnd().split('\r\n');

  it('empieza con BOM UTF-8 y usa CRLF', () => {
    expect(csv.startsWith(BOM)).toBe(true);
    expect(csv).toContain('\r\n');
  });

  it('cabecera exacta con separador ;', () => {
    expect(lineas[0]).toBe('Ejercicio;NIF_Declarante;NIF_Donante;Apellidos_Nombre_RazonSocial;Codigo_Provincia;Clave;Importe_Total;Recurrencia;Porcentaje_Deduccion_Aplicable;Deduccion_Estimada_EUR');
    expect(lineas[0].split(';')).toEqual([...COLUMNAS_182]);
  });

  it('filas con decimales con coma', () => {
    expect(lineas).toContain('2026;G99999997;00000001R;LUCÍA MARTÍN EJEMPLO;50;A;300,00;S;80/45;222,50');
    expect(lineas).toContain('2026;G99999997;B99999997;TALLERES DEMO HORIZONTE S.L.;50;A;1500,00;N;40;600,00');
    expect(lineas.slice(1).every((l) => l.split(';').length === 10)).toBe(true);
  });

  it('escapa separadores, comillas y fórmulas', () => {
    expect(escaparCampo('A;B')).toBe('"A;B"');
    expect(escaparCampo('Dice "hola"')).toBe('"Dice ""hola"""');
    expect(escaparCampo('=SUMA(A1)')).toBe("'=SUMA(A1)");
  });

  it('nombre de fichero', () => {
    expect(nombreArchivo182(2026, 'G99999997')).toBe('Modelo182_2026_G99999997.csv');
  });
});
