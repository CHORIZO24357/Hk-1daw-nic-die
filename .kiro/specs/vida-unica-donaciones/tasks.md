# Plan de implementación — Vida Única · Donaciones

Derivado de [`requirements.md`](./requirements.md) y [`design.md`](./design.md). Orden estricto: **el núcleo primero**. Cada tarea indica los requisitos que cubre y cómo se verifica.

## Fase 0 · Gobernanza Kiro

- [x] 0.1 Steering `estandares-proyecto.md` (`inclusion: always`), `normativa-fiscal-espana.md` y `proteccion-datos.md` (`fileMatch`) — _REQ-14, REQ-17, REQ-22_
- [x] 0.2 Skill `.kiro/skills/auditor-accesibilidad-rgpd.md` — _REQ-14, REQ-15, REQ-16, REQ-17_
- [x] 0.3 Hooks `tests-dominio-fiscal`, `verificar-readme-seguridad` y `auditoria-accesibilidad-manual` — _REQ-22_

## Fase 1 · Base del proyecto (núcleo)

- [x] 1.1 Inicializar Vite + React + TypeScript estricto, Vitest, `base: './'`, `lang="es"` — _REQ-14.1, REQ-22.2_
- [x] 1.2 Tipos del dominio (`domain/tipos.ts`) — _REQ-01, REQ-03, REQ-05, REQ-10_
- [x] 1.3 Validación NIF/NIE/CIF + tests — _REQ-01.2, REQ-03.2_
- [x] 1.4 Provincias por código postal — _REQ-03.4, REQ-12.3_
- [x] 1.5 Validación de formularios (entidad, donante, donación) + tests — _REQ-01.3, REQ-03, REQ-05.2, REQ-05.3_
- [x] 1.6 Dataset `data/datos_sinteticos.json` con 7 donantes y escenarios fiscales — _REQ-21.1, REQ-21.2_
- [x] 1.7 Almacenamiento `localStorage` con versión, recuperación ante corrupción y «Restaurar datos de demo» — _REQ-21.3, REQ-21.4_
- [x] 1.8 Reducer puro + contexto + tests — _REQ-03, REQ-05, REQ-10, REQ-18_

## Fase 2 · Interfaz del núcleo

- [x] 2.1 Layout accesible: saltar contenido, cabecera, nav, `main`, pie con textos legales, región `aria-live`, foco al `h1` — _REQ-14, REQ-17.1_
- [x] 2.2 Estilos mobile-first, paleta AA, foco visible, objetivos 44 px, tablas → tarjetas — _REQ-14.3, REQ-16_
- [x] 2.3 Logotipo accesible de Vida Única — _REQ-01.6, REQ-14.5_
- [x] 2.3.1 Emblema oficial PNG en cabecera, página pública, certificado y PDF (con fallback) + paleta derivada del emblema con contrastes verificados — _REQ-01.6, REQ-09, REQ-14.3_
- [x] 2.4 Página pública generada desde la ficha — _REQ-02_
- [x] 2.5 Ficha de la entidad editable (incluido logotipo y Ley 49/2002) — _REQ-01_
- [x] 2.6 Formulario de donante con primera capa RGPD y consentimiento desmarcado — _REQ-03, REQ-04_
- [x] 2.7 Listado de donantes con búsqueda y NIF enmascarado — _REQ-03.5, REQ-19_
- [x] 2.8 Formulario y listado de donaciones (anulación con confirmación) — _REQ-05_
- [x] 2.9 Flujo de la persona donante: identificarse/registrarse → donar → confirmación — _REQ-06_
- [x] 2.10 Certificado individual art. 24 + `@media print` + control de acceso — _REQ-07_
- [x] 2.11 Aviso legal y Política de privacidad (borradores) — _REQ-17_

## Fase 3 · Mejoras

- [x] 3.1 Certificado anual por ejercicio + selector en gestión — _REQ-08_
- [x] 3.2 PDF con jsPDF (carga diferida, nombre limpio, mismos textos) — _REQ-09_
- [x] 3.3 Cuotas periódicas: siguiente cuota, pausar/reactivar + tests — _REQ-10_
- [x] 3.4 Detalle de donante con histórico filtrable y totales por año — _REQ-10.1_

## Fase 4 · Desafío

- [x] 4.1 Motor fiscal: tramos IRPF, IS, recurrencia + tests — _REQ-11.1, REQ-11.2, REQ-11.5_
- [x] 4.2 Simulador con desglose, coste neto, barra 250 € y «¿y si dono X € más?» — _REQ-11.3, REQ-11.4, REQ-11.6_
- [x] 4.3 Modelo 182: filas, CSV con BOM y `;`, vista tabla/tarjetas + tests — _REQ-12_
- [x] 4.4 Cuadro de mando con KPIs, gráficos SVG y tabla alternativa + impacto público — _REQ-13_

## Fase 5 · Extras de accesibilidad y protección de datos

- [x] 5.1 Barra de accesibilidad plegable: alto contraste, lectura fácil, reducir movimiento, tamaño de texto — _REQ-15.1–15.4, REQ-15.7_
- [x] 5.2 Lectura en voz alta (`speechSynthesis`, es-ES) con Leer/Pausar/Detener — _REQ-15.5, REQ-15.6_
- [x] 5.3 Portal «Mis datos»: acceso, exportar JSON, rectificar, anonimizar/eliminar — _REQ-18_
- [x] 5.4 Acceso al panel con PIN SHA-256 + sal, bloqueo y acceso rápido del jurado + tests — _REQ-20_

## Fase 6 · Calidad y entrega

- [x] 6.1 Tests Vitest de todo el dominio en verde — _REQ-22.3_
- [x] 6.2 `npm run build` sin errores ni avisos de tipos — _REQ-22.2_
- [x] 6.3 `README.md` con arranque, Spec-Driven y listas de comprobación verificadas — _REQ-14, REQ-16, REQ-17_
- [x] 6.4 `PITCH.md` con guion de 3 minutos y preguntas del jurado — _Presentación_

## Registro de verificación (15/12/2026)

| Comprobación | Resultado |
|---|---|
| `npm test` (Vitest) | 11 ficheros, 132 tests en verde |
| `npm run build` (`tsc --noEmit` + Vite) | Sin errores |
| axe-core 4.10 (WCAG 2.0/2.1 A y AA + buenas prácticas) en 16 rutas a 320 px | 0 incidencias |
| Mismas rutas con alto contraste + lectura fácil + texto grande | 0 incidencias, sin scroll horizontal |
| Scroll horizontal a 320, 768 y 1280 px | Ninguno |
| Controles < 44 × 44 px | Ninguno |
| Un único `h1` por pantalla e `id` duplicados | Correcto / ninguno |
| Flujo E2E: identificarse → donar (bloqueo sin consentimiento) → PDF → certificado | Correcto (`Certificado_VidaUnica_2026_00000001R_VU-2026-XXXXXX.pdf`) |
| Cuota de diciembre de `00000004G` | Pasa a recurrente y se anuncia |
| CSV Modelo 182 | BOM UTF-8, `;`, decimales con coma |
| Errores en consola | Ninguno |