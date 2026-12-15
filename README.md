<p align="center">
  <img src="images/aws-logo.png" alt="Logotipo de AWS" height="60">
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img src="images/cfp-logo.png" alt="Logotipo de Campus Digital FP" height="60">
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img src="images/apser-logo.png" alt="Logotipo de Apser" height="60">
</p>

# Vida Única · Donaciones con certificado fiscal

Prototipo web **100 % local** para que la **Asociación Vida Única** (ONG ficticia de Zaragoza) registre las donaciones en dinero que recibe y emita al instante **certificados fiscales válidos (art. 24 de la Ley 49/2002)** para que cada persona donante se deduzca la donación en el IRPF.

Proyecto del **Hackathon Kiro AWS × Campus Digital FP** («Tecnología que acerca a las ONG»), construido con desarrollo **Spec-Driven en Kiro**. El briefing original está en [`docs/BRIEFING.md`](docs/BRIEFING.md) y el guion de presentación en [`PITCH.md`](PITCH.md).

> ⚠️ Todos los datos son **ficticios**. Los NIF (`00000001R`, `G99999997`, `B99999997`, `X0000000T`…) tienen dígito de control válido, pero no pertenecen a nadie. Los textos legales son **borradores orientativos**.

---

## 1. Arranque rápido

Requisitos: **Node.js 18 o superior** y npm.

```bash
npm install
npm run dev        # http://localhost:5173
```

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga |
| `npm test` | 132 tests unitarios con Vitest |
| `npm run build` | Comprueba tipos (`tsc --noEmit`) y genera `dist/` con `base: './'` |
| `npm run preview` | Sirve `dist/` en http://localhost:4173 |
| `npm run datos` | Regenera `data/datos_sinteticos.json` |

**Acceso al panel de gestión:** PIN público de demo `VidaUnica2026`, o el botón «Acceso rápido para el jurado». **Identificarse como donante:** `00000001R` + CP `50001` (o `00000004G` + `41001`).

**Restaurar la demo:** botón «Restaurar datos de demo» en el pie de todas las páginas y en la barra de gestión.

**GitHub Pages (opcional):** `npm run build` y publicar la carpeta `dist/`. El enrutado por hash (`#/ruta`) funciona sin configurar el servidor.

---

## 2. Un recorrido, cuatro pasos

| Paso | Pantalla | Qué ocurre |
|---|---|---|
| 1. La ONG se da a conocer | `#/` y `#/gestion/entidad` | La página pública se genera con la ficha de la entidad (logo, misión, contacto, Ley 49/2002). Si se edita la ficha, la página y los certificados cambian al momento. |
| 2. La persona dona | `#/donar` | Se identifica (NIF + CP) o se registra con los datos mínimos y el consentimiento, y dona (puntual o periódica, cuatro formas de pago, pago simulado). |
| 3. Descarga | `#/certificado/…`, `#/certificado-anual/…` | Certificado art. 24 en pantalla, imprimible (`@media print`) y en **PDF** generado en el navegador con jsPDF. |
| 4. Ve su impacto | `#/impacto`, `#/simulador`, `#/gestion` | Impacto social en cifras claras, simulador IRPF con recurrencia y cuadro de mando de la ONG. |

### Funcionalidad por niveles

| Nivel | Funcionalidad | Estado |
|---|---|---|
| **Núcleo** | Ficha de la entidad editable (CIF validado, logotipo, Ley 49/2002) + página pública | ✅ |
| **Núcleo** | Alta y listado de donantes (NIF/NIE/CIF con dígito de control, provincia automática por CP) | ✅ |
| **Núcleo** | Registro de donaciones (fecha, importe > 0, forma de pago, puntual/periódica) y anulación | ✅ |
| **Núcleo** | Certificado individual art. 24 imprimible con las 7 menciones obligatorias | ✅ |
| **Mejora** | Certificado anual agrupado por ejercicio (2024, 2025, 2026) | ✅ |
| **Mejora** | PDF en cliente: `Certificado_VidaUnica_2026_00000001R.pdf` | ✅ |
| **Mejora** | Cuotas periódicas (registrar siguiente cuota, pausar/reactivar) e histórico filtrable | ✅ |
| **Desafío** | Simulador IRPF 80 % / 40 % / 45 % e IS 40 % / 50 %, recurrencia automática, «¿y si dono X € más?» | ✅ |
| **Desafío** | Exportación Modelo 182 en CSV (`;`, UTF-8 con BOM, decimales con coma) | ✅ |
| **Desafío** | Cuadro de mando con KPIs, gráficos adaptables e impacto social | ✅ |

### Escenarios de la demo (ejercicio 2026)

| Donante | Histórico 2024 / 2025 / 2026 | Qué demuestra | Deducción |
|---|---|---|---|
| `00000001R` Lucía | 150 / 200 / 300 € | Recurrente → 80 % + **45 %** | 222,50 € |
| `00000002W` Jorge | 0 / 100 / 500 € | > 250 € sin recurrencia → 80 % + **40 %** | 300,00 € |
| `00000003A` Ana | 0 / 0 / 100 € | ≤ 250 € → 80 %; le faltan 150 € para agotar el tramo | 80,00 € |
| `00000004G` Carmen | 180 / 300 / 275 € | Cuota mensual de 25 €. Al **registrar la cuota de diciembre** llega a 300 € y **pasa a recurrente** | 210,00 → 222,50 € |
| `00000005M` Pablo | 400 / 150 / 300 € | Bajó en 2025 → **no** recurrente | 220,00 € |
| `B99999997` Talleres Demo Horizonte S.L. | 0 / 1.000 / 1.500 € | Empresa → Impuesto sobre Sociedades 40 % | 600,00 € |
| `X0000000T` Amina | 0 / 0 / 80 € | NIE y cuota trimestral con próxima fecha futura | 64,00 € |

Códigos de provincia en el Modelo 182: `50`, `28`, `08`, `41`, `46`.

---

## 3. Desarrollo Spec-Driven con Kiro

```
.kiro/
├── steering/
│   ├── estandares-proyecto.md        (inclusion: always) idioma, arquitectura, WCAG, responsive, RGPD, seguridad
│   ├── normativa-fiscal-espana.md    (fileMatch: src/domain/**) Ley 49/2002, RDL 6/2023, Modelo 182, NIF
│   └── proteccion-datos.md           (fileMatch: formularios y RGPD) primera capa, ARSULIPO, LSSI
├── skills/
│   └── auditor-accesibilidad-rgpd.md lista WCAG 2.1 AA (A1–A16) y RGPD (P1–P9) con formato de informe
├── hooks/
│   ├── tests-dominio-fiscal.kiro.hook        al guardar src/domain/** → npm test y corrige/crea tests
│   ├── verificar-readme-seguridad.kiro.hook  al guardar páginas/servicios/package.json → secretos, NIF reales, README
│   └── auditoria-accesibilidad-manual.kiro.hook  manual → ejecuta la skill y genera el informe
└── specs/vida-unica-donaciones/
    ├── requirements.md   22 requisitos REQ-01…REQ-22 en notación EARS
    ├── design.md         decisiones, modelo de datos, algoritmos y matriz de trazabilidad REQ → código → test
    └── tasks.md          plan por fases, todas las tareas cerradas + registro de verificación
```

**Trazabilidad:** cada fichero de `src/` empieza con `// REQ-XX`, y cada test indica los requisitos que cubre. La matriz completa está en `design.md` §9.

**Flujo seguido:** steering → requisitos EARS → diseño → tareas → código del núcleo → mejoras y desafío → tests y build → auditoría con navegador sin interfaz y axe-core → README y pitch.

---

## 4. Arquitectura

React 18 + Vite 5 + TypeScript estricto, CSS propio y una sola dependencia de ejecución extra (`jspdf`, que se carga solo al pulsar «Descargar PDF»).

```
src/
├── domain/      lógica pura y testeada: nif, fiscal, certificado, modelo182, rgpd, periodicas, impacto, validacion
├── services/    efectos del navegador: almacenamiento (localStorage), pdf (jsPDF), voz (speechSynthesis), cripto (Web Crypto), descargas
├── state/       reducer puro + contextos (estado, sesión, preferencias de accesibilidad, avisos aria-live)
├── components/  piezas accesibles: Campos, Dialogo, BarraAccesibilidad, VistaCertificado, SimuladorIRPF, GraficoBarras…
├── pages/       publico/ (Inicio, Donar, Certificados, MisDatos, Impacto, Simulador, Legal) y gestion/ (panel ONG)
└── styles/      global.css (mobile-first y modos de accesibilidad) y print.css
data/datos_sinteticos.json   dataset precargado en localStorage
scripts/generar_datos_sinteticos.mjs
```

Los textos legales del certificado se redactan una sola vez en `domain/certificado.ts`. La pantalla, el PDF y la lectura en voz alta usan ese mismo objeto, así que nunca difieren.

---

## 5. Lista de comprobación de accesibilidad WCAG 2.1 AA

Verificada el 15/12/2026 con Microsoft Edge sin interfaz (Playwright) y **axe-core 4.10** (reglas WCAG 2.0/2.1 A y AA y buenas prácticas) en las 16 rutas: **0 incidencias**, también con todos los modos de accesibilidad activados.

### Mínimo obligatorio

- [x] `lang="es"` en `<html>` y `document.title` distinto en cada pantalla
- [x] Uso completo con teclado: `Tab`, `Shift+Tab`, `Enter`, `Espacio` y `Escape` (cierra diálogos, el menú móvil y el panel de accesibilidad)
- [x] `:focus-visible` con contorno de 3 px y halo amarillo, visible sobre fondos claros y oscuros
- [x] Contraste ≥ 4,5:1 con la paleta del emblema: texto `#172033` 15,3:1, primario `#01255A` 14:1, blanco sobre el rojo de marca `#DA101E` 5,2:1, rojo de texto `#A90C17` 7,2:1, secundario `#4A5568` 7,1:1
- [x] `<label for>` en todos los controles; `<fieldset>` + `<legend>` en radios, domicilio e importes
- [x] Logotipo oficial (`public/logo-vida-unica.png`) con `alt` descriptivo (decorativo con `alt=""` junto al nombre); si no carga se muestran las iniciales; logos subidos con `alt` editable; iconos decorativos con `aria-hidden`
- [x] Un `h1` por pantalla y jerarquía `h1 > h2 > h3`
- [x] Avisos en una región `role="status"` + `aria-live="polite"`; errores con `aria-invalid`, `aria-describedby` y resumen enfocable
- [x] Enlace «Saltar al contenido principal» como primer elemento (no rompe el enrutado por hash)
- [x] Landmarks `<header>`, `<nav aria-label>`, `<main>`, `<footer>`; al navegar, el foco pasa al `h1`

### Extras

- [x] Barra de accesibilidad plegable (`aria-expanded`, `aria-pressed` en cada interruptor) que recuerda los ajustes
- [x] **Alto contraste** negro, blanco y amarillo
- [x] **Lectura fácil:** letra e interlineado mayores, bloques despejados y textos simplificados (componente `TextoFacil`)
- [x] **Reducir movimiento:** respeta `prefers-reduced-motion` y tiene conmutador manual
- [x] **Texto más grande** (+25 %)
- [x] **Lectura en voz alta** con `speechSynthesis` en `es-ES`: Leer, Pausar/Reanudar y Detener. Si hay un certificado en pantalla, lee el certificado. Si el navegador no tiene voz, lo indica.
- [x] Zoom al 200 %: el contenido refluye (equivale a 640 px de ancho) sin pérdida
- [x] Lector de pantalla: NIF enmascarado con texto alternativo, barras de gráficos leídas con su valor, `role="progressbar"` con `aria-valuetext`, indicador de pasos con `aria-current="step"`
- [x] Diálogos con `<dialog>` nativo: foco atrapado, `Escape` y devolución del foco

## 6. Lista de comprobación de diseño responsive

- [x] Mobile-first desde **320 px**, tableta **768 px** y escritorio **1280 px**: sin desplazamiento horizontal en ninguna ruta (medido)
- [x] Botones, enlaces de navegación y campos de al menos **44 × 44 px** (medido: 0 controles por debajo)
- [x] Menú plegable en móvil y tableta, navegación en línea en escritorio
- [x] Tablas convertidas en **tarjetas apiladas** por debajo de 640 px (`data-label` en cada celda)
- [x] Gráficos de barras HTML/CSS que se adaptan al ancho, con resumen textual y **tabla alternativa**
- [x] Certificado legible en móvil y maquetado en A4 al imprimir

## 7. Lista de comprobación de protección de datos (RGPD · LOPDGDD · LSSI)

### Mínimo obligatorio

- [x] **Aviso legal** y **Política de privacidad** enlazados en el pie de todas las vistas, marcados como borradores orientativos
- [x] Información básica de primera capa (responsable, finalidad, legitimación, destinatarios, derechos) junto a los formularios de alta y de donación
- [x] Casilla de consentimiento **desmarcada por defecto**; sin marcarla no se guarda nada
- [x] Minimización: nombre o razón social, NIF, domicilio fiscal y email **opcional**. Sin datos bancarios (pago simulado).

### Extras

- [x] Registro de la versión aceptada: `Política v1.0-2026` + marca temporal ISO + finalidad, visible en «Mis datos»
- [x] **Portal ARSULIPO** (`#/mis-datos`): ver datos, donaciones y consentimientos; exportar JSON; rectificar email y domicilio; pausar cuotas; **anonimizar** (conserva importes, art. 17.3.b RGPD) o **eliminar todo**, con diálogo de confirmación
- [x] NIF enmascarado `****0001*` en listados, cuadro de mando y Modelo 182, con botón «Mostrar» (`aria-pressed`); completo solo en el certificado
- [x] Certificados visibles solo para la persona identificada o para la gestión; la identificación falla con un mensaje genérico
- [x] Panel protegido con PIN verificado mediante **SHA-256 + sal (Web Crypto API)** y comparación en tiempo constante; bloqueo de 30 s tras 5 intentos; el PIN se puede cambiar (se guarda solo la nueva sal y el hash)
- [x] LSSI: solo almacenamiento local técnico (art. 22.2), detallado en la política; sin cookies, analítica ni servicios externos
- [x] Sin secretos en el código, sin `fetch` externos, sin `dangerouslySetInnerHTML`; CSV protegido contra inyección de fórmulas

> En producción: autenticación en servidor con usuarios personales y PBKDF2/Argon2, cifrado en reposo y registro de accesos.

---

## 8. Calidad y pruebas

```text
npm test        → 11 ficheros · 132 tests en verde
npm run build   → tsc sin errores · Vite build correcto
```

| Test | Cubre |
|---|---|
| `nif.test.ts` | DNI, NIE, CIF (letra/número de control según tipo), persona física vs. jurídica |
| `fiscal.test.ts` | 80/40/45 %, IS 40/50 %, redondeos, recurrencia (incluida la bajada de importe) |
| `certificado.test.ts` | Las menciones del art. 24, entidad no acogida, anuladas, anonimizados, certificado anual, nombre del PDF |
| `modelo182.test.ts` | Agregación, provincia, clave A, S/N, porcentajes, BOM, `;`, coma decimal, escape |
| `rgpd.test.ts` | Enmascarado, consentimiento versionado, exportación, anonimización y borrado |
| `periodicas.test.ts` | Periodos con fin de mes, siguiente cuota y paso de Carmen a recurrente |
| `cripto.test.ts` | Vector SHA-256, hash del PIN demo, sal aleatoria, PIN en claro ausente del dataset |
| `datos.test.ts` | NIF válidos del dataset y los siete escenarios fiscales |
| `validacion.test.ts`, `reducer.test.ts`, `impacto.test.ts` | Formularios, acciones de estado y métricas |

**Nota sobre dependencias:** `npm audit` avisa de vulnerabilidades en `vite`/`vitest`/`esbuild`. Solo afectan al servidor de desarrollo y al ejecutor de tests, no al `dist/` publicado. Corregirlas exige saltar a versiones que ya no admiten Node 18.

### Criterio fiscal adoptado

- IRPF (art. 19 Ley 49/2002, redacción del RDL 6/2023): 80 % de los primeros 250 €, 40 % del exceso y 45 % del exceso si es recurrente.
- Recurrencia: `Total(N-2) > 0 ∧ Total(N-1) ≥ Total(N-2) ∧ Total(N) ≥ Total(N-1)` a la misma entidad, solo con donaciones confirmadas.
- IS (art. 20): 40 %, o 50 % si es recurrente.
- El simulador recuerda los límites del 10 % de la base liquidable (IRPF) y del 15 % de la base imponible (IS), y que las comunidades autónomas pueden añadir deducciones.
