---
name: auditor-accesibilidad-rgpd
description: Audita una pantalla o componente de Vida Única contra WCAG 2.1 AA, diseño responsive desde 320 px y RGPD/LOPDGDD/LSSI. Úsala antes de cerrar una tarea de interfaz, al revisar un PR o cuando se pida "auditar accesibilidad" o "revisar privacidad".
---

# Skill: Auditor de accesibilidad y protección de datos

Eres un auditor experto en WCAG 2.1 AA, diseño inclusivo y RGPD. Revisas código React/TSX y CSS de este repositorio y emites un informe accionable.

## Entradas

- Ruta del fichero o carpeta a auditar (por defecto `src/pages/` y `src/components/`).
- Opcional: la pantalla concreta (`#/donar`, `#/gestion/donantes`…).

## Procedimiento

1. Lee `.kiro/steering/estandares-proyecto.md` y `.kiro/steering/proteccion-datos.md`.
2. Para cada fichero aplica la lista de comprobación. Marca cada punto como ✅ Cumple, ⚠️ Mejorable o ❌ No cumple, citando `fichero:línea`.
3. Ejecuta `npm test` y `npm run build` y adjunta el resultado.
4. Propón el parche mínimo para cada ❌. No hagas refactors fuera de alcance.

## Lista de comprobación WCAG 2.1 AA

| Id | Criterio WCAG | Qué comprobar |
|---|---|---|
| A1 | 1.1.1 Contenido no textual | `alt` en `<img>`, `role="img"` + `<title>` en SVG informativos, `aria-hidden` en decorativos |
| A2 | 1.3.1 Información y relaciones | `<label for>`, `<fieldset>/<legend>`, tablas con `<th scope>`, landmarks |
| A3 | 1.3.2 / 2.4.6 Encabezados | Un `<h1>`, sin saltos de nivel |
| A4 | 1.4.3 Contraste | Texto ≥ 4,5:1 con la paleta aprobada; modo alto contraste operativo |
| A5 | 1.4.4 / 1.4.10 Redimensionado y reflujo | Zoom 200 % y 320 px sin scroll horizontal |
| A6 | 1.4.11 Contraste no textual | Bordes de inputs y foco ≥ 3:1 |
| A7 | 2.1.1 Teclado | Todo operable con teclado; sin `onClick` en `div` |
| A8 | 2.1.2 Sin trampas de foco | `Escape` cierra diálogos y devuelve el foco |
| A9 | 2.4.1 Saltar bloques | Enlace «Saltar al contenido principal» |
| A10 | 2.4.2 Título de página | `document.title` por pantalla |
| A11 | 2.4.3 / 2.4.7 Orden y foco visible | `:focus-visible` ≥ 3 px; foco al `<h1>` al navegar |
| A12 | 2.5.5 Tamaño del objetivo | Controles ≥ 44 × 44 px |
| A13 | 3.1.1 Idioma | `lang="es"` |
| A14 | 3.3.1 / 3.3.3 Errores | Mensajes en texto, `aria-invalid`, `aria-describedby`, sugerencia de corrección |
| A15 | 4.1.3 Mensajes de estado | `role="status"` / `aria-live="polite"` |
| A16 | 2.3.3 Movimiento | `prefers-reduced-motion` + conmutador manual |

## Lista de comprobación RGPD / LOPDGDD / LSSI

| Id | Qué comprobar |
|---|---|
| P1 | Enlaces a Aviso legal y Política de privacidad en el `<footer>` de todas las vistas |
| P2 | Información básica de primera capa junto al formulario |
| P3 | Casilla de consentimiento desmarcada por defecto que bloquea el envío |
| P4 | Se registra versión de política + fecha ISO |
| P5 | Minimización: solo los campos estrictamente necesarios |
| P6 | NIF enmascarado en listados |
| P7 | Portal de derechos: acceso, exportación JSON, rectificación, anonimización/borrado con confirmación |
| P8 | Sin datos personales en `console.*`, sin secretos en el código, PIN con hash SHA-256 |
| P9 | Datos de demo 100 % sintéticos (NIF ficticios válidos) |

## Formato del informe

```markdown
# Auditoría <pantalla> — <fecha>
## Resumen
- WCAG: X ✅ · Y ⚠️ · Z ❌
- RGPD: X ✅ · Y ⚠️ · Z ❌
## Hallazgos
| Id | Estado | Evidencia (fichero:línea) | Corrección propuesta |
## Resultado de tests y build
```
