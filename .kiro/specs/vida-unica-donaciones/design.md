# Diseño técnico — Vida Única · Donaciones con certificado fiscal

Documento derivado de [`requirements.md`](./requirements.md). Cada decisión cita los `REQ-XX` que satisface.

## 1. Decisiones de arquitectura

| Decisión | Alternativas valoradas | Motivo | REQ |
|---|---|---|---|
| React 18 + Vite 5 + TypeScript estricto | Vanilla JS, Next.js | Arranque inmediato, build estático, tipado del dominio fiscal. Vite 5 es compatible con Node 18. | REQ-22 |
| Estado en `localStorage` con reducer puro | IndexedDB, backend | Cero infraestructura; el reducer puro se testea sin navegador. | REQ-21, REQ-22 |
| Enrutado por hash propio (`#/ruta`) | react-router | Funciona en GitHub Pages sin reescrituras y sin dependencia extra. | REQ-22 |
| Dominio en funciones puras (`src/domain`) | Lógica en componentes | Las reglas fiscales y RGPD se testean de forma aislada y se reutilizan en pantalla, PDF y CSV. | REQ-07, REQ-11, REQ-12 |
| PDF con `jsPDF` dibujando texto (carga diferida) | html2canvas, impresión | Texto seleccionable y accesible, fichero ligero, 100 % cliente; `import()` dinámico para no penalizar la carga inicial. | REQ-09 |
| Gráficos de barras HTML/CSS propios (`<figure>` + lista + tabla alternativa) | SVG, Chart.js, Recharts | Refluyen solos a 320 px y al 200 % de zoom (un SVG escalado deja el texto ilegible), el lector de pantalla lee cada barra con su valor, sin dependencias. | REQ-13, REQ-16 |
| `<dialog>` nativo para confirmaciones | Modal propio | `Escape` y atrapado de foco nativos. | REQ-14, REQ-18 |
| SHA-256 + sal con Web Crypto | bcrypt, texto plano | Disponible en el navegador sin dependencias; suficiente para una demo local. En producción: PBKDF2/Argon2 y servidor. | REQ-20 |

## 2. Vista de componentes

```mermaid
flowchart TB
  subgraph UI["src/pages + src/components"]
    P[Páginas públicas<br/>Inicio · Donar · Certificado · Mis datos · Impacto · Simulador · Legal]
    G[Panel de gestión<br/>Cuadro de mando · Entidad · Donantes · Donaciones · Certificados · Modelo 182]
    C[Componentes<br/>Cabecera · BarraAccesibilidad · PiePagina · Formularios · VistaCertificado · GraficoBarras]
  end
  subgraph Estado["src/state"]
    R[reducer.ts<br/>acciones puras]
    X[AppContext · Preferencias · Avisos · Sesión]
  end
  subgraph Dominio["src/domain (puro, testeado)"]
    N[nif.ts] --- F[fiscal.ts] --- CE[certificado.ts] --- M[modelo182.ts]
    RG[rgpd.ts] --- PE[periodicas.ts] --- I[impacto.ts] --- V[validacion.ts]
  end
  subgraph Servicios["src/services (efectos del navegador)"]
    S1[almacenamiento.ts<br/>localStorage] --- S2[pdf.ts<br/>jsPDF] --- S3[voz.ts<br/>speechSynthesis] --- S4[cripto.ts<br/>Web Crypto] --- S5[descargas.ts<br/>Blob]
  end
  D[(data/datos_sinteticos.json)] --> S1
  UI --> Estado --> Dominio
  UI --> Servicios
  Servicios --> Dominio
```

## 3. Modelo de datos (`src/domain/tipos.ts`)

```ts
type FormaPago = 'transferencia' | 'tarjeta' | 'domiciliacion' | 'bizum';
type Modalidad = 'puntual' | 'periodica';
type Periodicidad = 'mensual' | 'trimestral' | 'anual';
type TipoPersona = 'fisica' | 'juridica';

interface Domicilio { direccion; codigoPostal; localidad; provincia }

interface Entidad {            // REQ-01
  denominacion; marca; nif; domicilio: Domicilio; email; telefono;
  mision; destinoDonaciones; logoDataUrl: string | null; logoAlt;
  acogidaLey49: boolean; firmanteNombre; firmanteCargo;
}

interface RegistroConsentimiento {  // REQ-04.4, REQ-18.5
  accion: 'otorgado' | 'rectificacion' | 'anonimizacion';
  version: 'Política v1.0-2026'; finalidad; fechaISO;
}

interface Donante {             // REQ-03
  id; tipo: TipoPersona; nombre; nif; domicilio: Domicilio; email?: string;
  fechaAlta; consentimientos: RegistroConsentimiento[]; anonimizado: boolean;
}

interface Donacion {            // REQ-05
  id; donanteId; fecha /* AAAA-MM-DD */; importe /* € con 2 decimales */;
  formaPago; modalidad; periodicidad?; cuotaId?; estado: 'confirmada' | 'anulada';
  codigoCertificado /* VU-AAAA-XXXXXX */;
}

interface CuotaPeriodica {      // REQ-10
  id; donanteId; importe; periodicidad; formaPago;
  fechaInicio; proximaFecha; activa: boolean;
}

interface Seguridad { protegerPanel: boolean; sal: string; hashPin: string }  // REQ-20

interface EstadoApp { version: 1; entidad; donantes; donaciones; cuotas; seguridad }
```

Las preferencias de accesibilidad se guardan aparte (`vidaunica:preferencias`) para que «Restaurar datos de demo» no las borre. La sesión de gestión y la de la persona donante viven en `sessionStorage` (se pierden al cerrar la pestaña).

## 4. Rutas y pantallas

| Ruta | Pantalla | Zona | REQ |
|---|---|---|---|
| `#/` | Inicio: página pública generada desde la ficha | Pública | REQ-02 |
| `#/donar` | Asistente: identificarse/registrarse → donar → confirmación | Pública | REQ-03, REQ-04, REQ-05, REQ-06 |
| `#/certificado/:donacionId` | Certificado individual | Donante identificado o gestión | REQ-07, REQ-09 |
| `#/certificado-anual/:donanteId/:anio` | Certificado anual | Donante identificado o gestión | REQ-08, REQ-09 |
| `#/mis-datos` | Portal ARSULIPO | Pública + identificación | REQ-18 |
| `#/impacto` | Impacto agregado + impacto personal | Pública | REQ-13.4 |
| `#/simulador` | Simulador IRPF | Pública | REQ-11 |
| `#/aviso-legal`, `#/privacidad` | Textos legales | Pública | REQ-17 |
| `#/gestion` | Cuadro de mando | Gestión (PIN) | REQ-13, REQ-20 |
| `#/gestion/entidad` | Ficha de la entidad | Gestión | REQ-01 |
| `#/gestion/donantes` · `/nuevo` · `/:id` | Listado, alta, detalle + histórico + cuotas | Gestión | REQ-03, REQ-10, REQ-19 |
| `#/gestion/donaciones` | Registro y listado de donaciones | Gestión | REQ-05 |
| `#/gestion/certificados` | Selector donante + ejercicio | Gestión | REQ-07, REQ-08 |
| `#/gestion/modelo-182` | Vista previa y CSV | Gestión | REQ-12 |
| `#/gestion/simulador` | Simulador con cualquier donante | Gestión | REQ-11 |

Al cambiar de ruta, el componente `Pagina` fija `document.title`, mueve el foco al `<h1>` y anuncia el cambio (REQ-14.9).

## 5. Algoritmos de dominio

### 5.1 NIF / NIE / CIF (`nif.ts`) — REQ-01.2, REQ-03.2

- Normaliza (mayúsculas, sin espacios ni guiones).
- DNI `^\d{8}[A-Z]$`, NIE `^[XYZ]\d{7}[A-Z]$`, CIF `^[ABCDEFGHJNPQRSUVW]\d{7}[0-9A-J]$`.
- Devuelve `{ valido, tipo: 'DNI'|'NIE'|'CIF', normalizado, error? }`.

### 5.2 Deducción (`fiscal.ts`) — REQ-11

```
totalesPorAnio(donaciones, donanteId) → { 2024: x, 2025: y, 2026: z }   // solo confirmadas
esRecurrente(t, N) = t[N-2] > 0 ∧ t[N-1] ≥ t[N-2] ∧ t[N] ≥ t[N-1]

IRPF (física):
  tramo80 = min(base, 250);  exceso = max(base − 250, 0)
  pct = recurrente ? 45 : 40
  deducción = 0,80·tramo80 + pct/100·exceso
IS (jurídica):
  deducción = (recurrente ? 0,50 : 0,40) · base
costeNeto = base − deducción
faltaPara250 = max(250 − base, 0)
```

Todo se calcula en céntimos enteros y se redondea a 2 decimales.

Escenarios del dataset (ejercicio 2026):

| Donante | 2024 | 2025 | 2026 | Recurrente | Deducción | Coste neto |
|---|---|---|---|---|---|---|
| 00000001R | 150 | 200 | 300 | Sí | 200 + 22,50 = **222,50 €** | 77,50 € |
| 00000002W | 0 | 0 | 500 | No | 200 + 100 = **300,00 €** | 200,00 € |
| 00000003A | 0 | 0 | 100 | No | **80,00 €** (faltan 150 € para agotar el 80 %) | 20,00 € |
| 00000004G | 150 | 300 | 275 (+25 pendiente) | No → **Sí** al registrar la cuota de diciembre | 210,00 → 222,50 € | |
| 00000005M | 400 | 150 | 300 | No (bajó en 2025) | 200 + 20 = **220,00 €** | 80,00 € |
| B99999997 | 0 | 1.000 | 1.500 | No (IS 40 %) | **600,00 €** | 900,00 € |

### 5.3 Certificado (`certificado.ts`) — REQ-07, REQ-08

- `crearCertificadoIndividual(estado, donacionId, hoy)` y `crearCertificadoAnual(estado, donanteId, anio, hoy)` devuelven un `DatosCertificado` con todas las piezas y los **párrafos legales ya redactados** (`parrafos.mecenazgo`, `parrafos.destino`, `parrafos.irrevocable`…).
- `comprobarCamposArt24(cert)` devuelve la lista de campos ausentes (vacía = válido). La vista y el PDF no se ofrecen si no está vacía.
- Pantalla (`VistaCertificado`) y PDF (`services/pdf.ts`) consumen el mismo objeto ⇒ textos idénticos (REQ-09.3).
- Código anual: `VU-A<año>-<hash FNV-1a corto de donante y año>` (determinista); código individual: el de la donación (`VU-AAAA-XXXXXX`, aleatorio con `crypto.getRandomValues`).

### 5.4 Modelo 182 (`modelo182.ts`) — REQ-12

- `generarFilas182(estado, anio)` agrupa por donante no anonimizado con importe > 0.
- `filasACsv(filas)` → `"\uFEFF" + cabecera + filas` con `;`, `\r\n`, decimales con coma y escape de comillas.
- Provincia = `codigoPostal.slice(0, 2)`.

### 5.5 RGPD (`rgpd.ts`) — REQ-04, REQ-18, REQ-19

- `enmascararNif(nif)` → `****` + posiciones 5-8 + `*`.
- `crearConsentimiento(finalidad, fechaISO)` → registro con `VERSION_POLITICA`.
- `exportarDatosDonante(estado, id)` → objeto serializable (datos, consentimientos, donaciones, cuotas).
- `anonimizarDonante(estado, id, fechaISO)` → nombre «Donante anonimizado», NIF/email/domicilio vacíos, cuotas desactivadas, donaciones intactas.
- `eliminarDonante(estado, id)` → elimina donante, donaciones y cuotas.

### 5.6 Cuotas periódicas (`periodicas.ts`) — REQ-10

- `sumarPeriodo(fecha, periodicidad)` suma 1, 3 o 12 meses ajustando fin de mes (31-ene + 1 mes = 28/29-feb).
- `registrarSiguienteCuota(estado, cuotaId, hoy)` crea la donación en `proximaFecha` (o `hoy` si es futura) y avanza la fecha.

### 5.7 Impacto (`impacto.ts`) — REQ-13

- `calcularMetricas(estado, anio)` → KPIs, series por año/mes/forma de pago, deducciones estimadas.
- Equivalencias ilustrativas configurables: 30 € = una cesta básica semanal; 15 € = una hora de acompañamiento social.

## 6. Accesibilidad (REQ-14, REQ-15, REQ-16)

- **Estructura:** `SaltarContenido` → `BarraAccesibilidad` → `<header>` con `<nav aria-label="Principal">` → `<main id="contenido-principal" tabindex="-1">` → `<footer>`.
- **Preferencias:** clases en `<html>` (`alto-contraste`, `lectura-facil`, `reducir-movimiento`, `texto-grande`). El CSS usa variables (`--color-*`) que cada modo redefine.
- **Lectura fácil:** componente `<TextoFacil facil="…">texto normal</TextoFacil>` que alterna textos.
- **Voz:** `services/voz.ts` trocea el texto en frases (evita el corte de Chrome en textos largos), elige voz `es-ES` y expone `leer`, `pausar`, `reanudar`, `detener`. Lee `[data-lectura]` si existe (certificado) o `#contenido-principal`.
- **Foco:** `:focus-visible { outline: 3px solid var(--color-foco); outline-offset: 2px; box-shadow: 0 0 0 6px var(--color-halo) }`.
- **Tablas responsive:** `<table class="tabla-responsive">` + `data-label` en cada `<td>`; < 640 px se muestran como tarjetas.
- **Impresión:** `@media print` oculta `.no-imprimir`, `header`, `nav`, `footer`, barra; fuerza negro sobre blanco y `@page { size: A4; margin: 15mm }`.

## 7. Seguridad y privacidad (REQ-17 a REQ-20, REQ-22)

- PIN demo público `VidaUnica2026` ⇒ en el código solo se guarda `sal` y `SHA-256("vu-demo-2026:VidaUnica2026")`.
- Bloqueo de 30 s tras 5 intentos fallidos (contador en `sessionStorage`).
- Certificados solo visibles para la persona donante identificada en la sesión o para la gestión (el certificado muestra el NIF completo).
- Identificación de donante con NIF + CP y mensaje de error genérico (no revela si el NIF existe).
- CSV: escape de `"` y campos con `;`; prevención de inyección de fórmulas (prefijo `'` si empieza por `= + - @`).
- Sin `dangerouslySetInnerHTML`, sin `fetch` externos.

## 8. Estrategia de pruebas (REQ-22.3)

| Fichero de test | Cubre |
|---|---|
| `nif.test.ts` | DNI, NIE, CIF válidos/erróneos, tipo según persona |
| `fiscal.test.ts` | Tramos 80/40/45, IS 40/50, recurrencia (incluida bajada de importe), redondeos |
| `certificado.test.ts` | Campos art. 24, menciones legales, entidad no acogida, certificado anual |
| `modelo182.test.ts` | Agregación, provincia, BOM, separador, decimales, escape, anonimizados |
| `rgpd.test.ts` | Enmascarado, consentimiento versionado, exportación, anonimización |
| `periodicas.test.ts` | Suma de periodos y siguiente cuota |
| `cripto.test.ts` | SHA-256 conocido y verificación del PIN |
| `datos.test.ts` | Todos los NIF del dataset son válidos y los escenarios fiscales se cumplen |
| `reducer.test.ts` | Alta sin duplicados, anulación, cuotas, rectificación, restauración |
| `impacto.test.ts` | KPIs, series y equivalencias del cuadro de mando |
| `validacion.test.ts` | Reglas de formularios (importe, fecha, CP, email) |

## 9. Matriz de trazabilidad

| REQ | Código principal | Tests |
|---|---|---|
| REQ-01 | `pages/gestion/FichaEntidad.tsx`, `domain/validacion.ts`, `domain/nif.ts` | `nif.test.ts`, `validacion.test.ts` |
| REQ-02 | `pages/publico/Inicio.tsx`, `components/Logo.tsx` | — (visual) |
| REQ-03 | `components/FormularioDonante.tsx`, `pages/gestion/Donantes.tsx`, `domain/provincias.ts` | `nif.test.ts`, `validacion.test.ts` |
| REQ-04 | `components/InfoProteccionDatos.tsx`, `domain/rgpd.ts` | `rgpd.test.ts` |
| REQ-05 | `components/FormularioDonacion.tsx`, `pages/gestion/Donaciones.tsx`, `state/reducer.ts` | `validacion.test.ts`, `reducer.test.ts` |
| REQ-06 | `pages/publico/Donar.tsx`, `state/Sesion.tsx` | `reducer.test.ts` |
| REQ-07 | `domain/certificado.ts`, `components/VistaCertificado.tsx`, `pages/publico/Certificados.tsx`, `styles/print.css` | `certificado.test.ts` |
| REQ-08 | `domain/certificado.ts`, `pages/publico/Certificados.tsx`, `pages/gestion/CertificadosGestion.tsx` | `certificado.test.ts` |
| REQ-09 | `services/pdf.ts` | `certificado.test.ts` (nombre de fichero) |
| REQ-10 | `domain/periodicas.ts`, `pages/gestion/DetalleDonante.tsx` | `periodicas.test.ts`, `reducer.test.ts` |
| REQ-11 | `domain/fiscal.ts`, `components/SimuladorIRPF.tsx`, `components/DesgloseDeduccion.tsx` | `fiscal.test.ts`, `datos.test.ts` |
| REQ-12 | `domain/modelo182.ts`, `pages/gestion/Modelo182.tsx` | `modelo182.test.ts` |
| REQ-13 | `domain/impacto.ts`, `pages/gestion/CuadroMando.tsx`, `pages/publico/Impacto.tsx`, `components/GraficoBarras.tsx` | `impacto.test.ts` |
| REQ-14 | `App.tsx`, `components/Pagina.tsx`, `components/Campos.tsx`, `styles/global.css` | Lista manual en README |
| REQ-15 | `components/BarraAccesibilidad.tsx`, `state/Preferencias.tsx`, `services/voz.ts`, `components/TextoFacil.tsx` | Lista manual en README |
| REQ-16 | `styles/global.css` | Lista manual en README |
| REQ-17 | `components/PiePagina.tsx`, `pages/publico/Legal.tsx` | Lista manual en README |
| REQ-18 | `pages/publico/MisDatos.tsx`, `domain/rgpd.ts` | `rgpd.test.ts` |
| REQ-19 | `components/NifEnmascarado.tsx`, `domain/rgpd.ts` | `rgpd.test.ts` |
| REQ-20 | `services/cripto.ts`, `pages/gestion/AccesoGestion.tsx` | `cripto.test.ts` |
| REQ-21 | `data/datos_sinteticos.json`, `scripts/generar_datos_sinteticos.mjs`, `services/almacenamiento.ts` | `datos.test.ts` |
| REQ-22 | `vite.config.ts`, `package.json` | `npm test`, `npm run build` |
