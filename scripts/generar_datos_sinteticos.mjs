// Genera data/datos_sinteticos.json con datos 100 % ficticios · REQ-21
// Uso: npm run datos
// Los NIF tienen dígito de control válido pero son patrones ficticios (0000000xL, G/B99999997, X0000000T).
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const codigo = (anio, semilla) => {
  const h = createHash('sha256').update(`vida-unica:${semilla}`).digest();
  return `VU-${anio}-${Array.from(h.subarray(0, 6), (b) => ALFABETO[b % ALFABETO.length]).join('')}`;
};

const VERSION = 'Política v1.0-2026';
const FINALIDAD = 'Gestión de donaciones, emisión de certificados fiscales y presentación del Modelo 182';
const consentimiento = (fecha) => [{ accion: 'otorgado', version: VERSION, finalidad: FINALIDAD, fechaISO: `${fecha}T10:00:00.000Z` }];
const dom = (direccion, codigoPostal, localidad, provincia) => ({ direccion, codigoPostal, localidad, provincia });

const donantes = [
  { id: 'dnt-001', tipo: 'fisica', nombre: 'Lucía Martín Ejemplo', nif: '00000001R', domicilio: dom('Calle Ficticia del Ebro, 1, 2.º B', '50001', 'Zaragoza', 'Zaragoza'), email: 'lucia.martin@correo.example', fechaAlta: '2024-03-10' },
  { id: 'dnt-002', tipo: 'fisica', nombre: 'Jorge Pérez Ficticio', nif: '00000002W', domicilio: dom('Gran Vía Demo, 22, 4.º A', '28001', 'Madrid', 'Madrid'), email: 'jorge.perez@correo.example', fechaAlta: '2025-11-30' },
  { id: 'dnt-003', tipo: 'fisica', nombre: 'Ana Gómez Prueba', nif: '00000003A', domicilio: dom('Passeig Imaginari, 5, 1.º 1.ª', '08001', 'Barcelona', 'Barcelona'), fechaAlta: '2026-06-01' },
  { id: 'dnt-004', tipo: 'fisica', nombre: 'Carmen Ruiz Demo', nif: '00000004G', domicilio: dom('Avenida Simulada, 8, bajo', '41001', 'Sevilla', 'Sevilla'), email: 'carmen.ruiz@correo.example', fechaAlta: '2024-07-05' },
  { id: 'dnt-005', tipo: 'fisica', nombre: 'Pablo Sanz Muestra', nif: '00000005M', domicilio: dom('Calle Inventada, 15, 3.º C', '46001', 'Valencia', 'Valencia/València'), fechaAlta: '2024-04-22' },
  { id: 'dnt-006', tipo: 'juridica', nombre: 'Talleres Demo Horizonte S.L.', nif: 'B99999997', domicilio: dom('Polígono Ficticio Las Eras, nave 3', '50001', 'Zaragoza', 'Zaragoza'), email: 'administracion@talleresdemo.example', fechaAlta: '2025-12-01' },
  { id: 'dnt-007', tipo: 'fisica', nombre: 'Amina El Idrissi Ficticia', nif: 'X0000000T', domicilio: dom('Calle Supuesta, 3, 5.º D', '28001', 'Madrid', 'Madrid'), email: 'amina.elidrissi@correo.example', fechaAlta: '2026-03-01' },
].map((d) => ({ ...d, consentimientos: consentimiento(d.fechaAlta), anonimizado: false }));

const donaciones = [];
let n = 0;
const add = (donanteId, fecha, importe, formaPago, periodicidad, cuotaId) => {
  n++;
  const id = `don-${String(n).padStart(3, '0')}`;
  const d = { id, donanteId, fecha, importe, formaPago, modalidad: periodicidad ? 'periodica' : 'puntual' };
  if (periodicidad) Object.assign(d, { periodicidad, cuotaId });
  donaciones.push({ ...d, estado: 'confirmada', codigoCertificado: codigo(fecha.slice(0, 4), id) });
};

// 00000001R · recurrente: 150 → 200 → 300 (80 % + 45 %)
add('dnt-001', '2024-03-10', 150, 'transferencia');
add('dnt-001', '2025-03-12', 200, 'bizum');
add('dnt-001', '2026-02-14', 150, 'tarjeta');
add('dnt-001', '2026-10-20', 150, 'transferencia');
// 00000002W · > 250 € en 2026 sin 3 años de historial (80 % + 40 %)
add('dnt-002', '2025-11-30', 100, 'tarjeta');
add('dnt-002', '2026-05-08', 500, 'transferencia');
// 00000003A · ≤ 250 € (80 % íntegro, le faltan 150 €)
add('dnt-003', '2026-06-01', 100, 'bizum');
// 00000004G · cuota mensual de 25 € desde jul-2024; falta la de dic-2026 → al registrarla pasa a recurrente
for (let y = 2024; y <= 2026; y++) {
  for (let m = 1; m <= 12; m++) {
    if ((y === 2024 && m < 7) || (y === 2026 && m > 11)) continue;
    add('dnt-004', `${y}-${String(m).padStart(2, '0')}-05`, 25, 'domiciliacion', 'mensual', 'cuo-001');
  }
}
add('dnt-004', '2024-12-20', 30, 'tarjeta');
// 00000005M · bajó en 2025 → no recurrente
add('dnt-005', '2024-04-22', 400, 'transferencia');
add('dnt-005', '2025-04-20', 150, 'transferencia');
add('dnt-005', '2026-04-18', 300, 'transferencia');
// B99999997 · empresa (Impuesto sobre Sociedades 40 %)
add('dnt-006', '2025-12-01', 1000, 'transferencia');
add('dnt-006', '2026-06-15', 750, 'transferencia');
add('dnt-006', '2026-11-30', 750, 'transferencia');
// X0000000T · NIE, cuota trimestral con próxima fecha futura
for (const f of ['2026-03-01', '2026-06-01', '2026-09-01', '2026-12-01']) add('dnt-007', f, 20, 'tarjeta', 'trimestral', 'cuo-002');

donaciones.sort((a, b) => a.fecha.localeCompare(b.fecha) || a.id.localeCompare(b.id));

const salida = {
  _aviso: 'Datos 100 % ficticios para la demo del Hackathon Kiro AWS × Campus Digital FP. Los NIF tienen dígito de control válido pero no pertenecen a ninguna persona ni entidad real.',
  version: 1,
  entidad: {
    denominacion: 'Asociación Vida Única',
    marca: 'Vida Única',
    nif: 'G99999997',
    domicilio: dom('Calle Ejemplo Solidario, 12', '50001', 'Zaragoza', 'Zaragoza'),
    email: 'contacto@vidaunica.example',
    telefono: '+34 900 000 000',
    mision: 'Acompañamos a personas y familias en situación de vulnerabilidad ofreciendo apoyo integral, acceso a recursos básicos y redes comunitarias para que cada persona pueda construir un proyecto de vida digno.',
    destinoDonaciones: 'Programas de acompañamiento integral a personas y familias en situación de vulnerabilidad: atención social, acceso a alimentación y recursos básicos, y creación de redes comunitarias de apoyo',
    logoDataUrl: null,
    logoAlt: 'Logotipo de Vida Única: manos protegiendo un corazón con las iniciales VU',
    acogidaLey49: true,
    firmanteNombre: 'María Ejemplo Ficticia',
    firmanteCargo: 'Secretaria de la Junta Directiva',
  },
  // PIN público de demo «VidaUnica2026»: solo se guarda SHA-256("vu-demo-2026:" + PIN).
  seguridad: { protegerPanel: true, sal: 'vu-demo-2026', hashPin: createHash('sha256').update('vu-demo-2026:VidaUnica2026').digest('hex') },
  donantes,
  donaciones,
  cuotas: [
    { id: 'cuo-001', donanteId: 'dnt-004', importe: 25, periodicidad: 'mensual', formaPago: 'domiciliacion', fechaInicio: '2024-07-05', proximaFecha: '2026-12-05', activa: true },
    { id: 'cuo-002', donanteId: 'dnt-007', importe: 20, periodicidad: 'trimestral', formaPago: 'tarjeta', fechaInicio: '2026-03-01', proximaFecha: '2027-03-01', activa: true },
  ],
};

const destino = fileURLToPath(new URL('../data/datos_sinteticos.json', import.meta.url));
writeFileSync(destino, `${JSON.stringify(salida, null, 2)}\n`, 'utf8');
console.log(`Generado ${destino}: ${donantes.length} donantes, ${donaciones.length} donaciones.`);
