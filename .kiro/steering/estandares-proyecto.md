---
inclusion: always
---

# Estándares del proyecto «Vida Única · Donaciones»

Reglas permanentes para cualquier código, texto o especificación que se genere en este repositorio.
Si una petición entra en conflicto con estas reglas, se aplica este orden: **seguridad y protección de datos → corrección fiscal → accesibilidad → velocidad y estilo**.

## 1. Idioma y tono

- Todo el contenido visible, los mensajes de error, los comentarios y la documentación se escriben en **español de España** (`lang="es"`).
- Formato de números y fechas con `Intl` y locale `es-ES`: `1.234,56 €`, `15/12/2026`.
- Tono cercano, claro y respetuoso con las personas donantes. Frases cortas. Sin tecnicismos innecesarios.
- Se habla de «persona donante», no de «usuario» ni «cliente».

## 2. Stack y arquitectura

- React 18 + Vite 5 + TypeScript estricto (`strict: true`). Sin `any` salvo justificación en comentario.
- CSS propio en `src/styles/` (sin frameworks de UI). Mobile-first.
- 100 % local: `localStorage` + `data/datos_sinteticos.json`. **Prohibido** llamar a APIs externas, CDNs, analítica o servicios cloud.
- `vite.config.ts` con `base: './'` para poder publicar en GitHub Pages. Enrutado por hash (`#/ruta`).
- Capas:
  - `src/domain/` → lógica pura y testeable (NIF, fiscalidad, certificados, Modelo 182, RGPD). Sin React ni DOM.
  - `src/services/` → efectos del navegador (almacenamiento, PDF, descargas, voz, Web Crypto).
  - `src/state/` → estado global (reducer puro + contexto).
  - `src/components/` → piezas reutilizables y accesibles.
  - `src/pages/` → pantallas (`publico/` y `gestion/`).
- Cada función de dominio y cada pantalla incluye una referencia de trazabilidad en un comentario: `// REQ-XX`.

## 3. Accesibilidad WCAG 2.1 AA (criterios mínimos en TODAS las pantallas)

1. `lang="es"` en `<html>`. Título de documento (`document.title`) distinto por pantalla.
2. Landmarks: `<header>`, `<nav aria-label>`, `<main id="contenido-principal" tabindex="-1">`, `<footer>`.
3. Enlace «Saltar al contenido principal» como primer elemento enfocable.
4. Un solo `<h1>` por pantalla y jerarquía `h1 > h2 > h3` sin saltos.
5. Todo control tiene `<label for>` visible. Los grupos de radio/checkbox usan `<fieldset>` + `<legend>`.
6. Errores: texto visible asociado con `aria-describedby`, `aria-invalid="true"` y resumen en región `aria-live="polite"`.
7. Avisos globales en una única región `role="status"` `aria-live="polite"`.
8. Navegación completa con teclado: `Tab`, `Shift+Tab`, `Enter`, `Espacio` y `Escape` (cierra diálogos y paneles). Nada de `div` clicables: usar `<button>` o `<a>`.
9. Foco visible de alto contraste con `:focus-visible` (contorno ≥ 3 px). El foco nunca queda oculto.
10. Contraste mínimo 4,5:1 en texto y 3:1 en componentes. Paleta aprobada:
    Derivada del emblema oficial (`public/logo-vida-unica.png`, azul marino y rojo). Contrastes calculados con la fórmula WCAG 2.1:

    | Uso | Color | Contraste |
    |---|---|---|
    | Primario (botones, enlaces, títulos) | `#01255A` · hover `#00163A` | 14,0:1 sobre el fondo; blanco encima 14,9:1 |
    | Rojo de marca (fondo del CTA «Quiero donar», números de paso) | `#DA101E` · hover `#A90C17` | blanco encima 5,2:1 |
    | Rojo para texto sobre fondos claros | `#A90C17` | 7,2:1 |
    | Texto principal / secundario | `#172033` / `#4A5568` | 15,3:1 / 7,1:1 |
    | Fondo página / tarjetas y cabecera | `#F7F8FB` / `#FFFFFF` | — |
    | Fondo suave azul (información, impacto) / rojo (destacados, simulador) | `#EDF1F8` / `#FDF0F1` | texto y primario > 6,6:1 |
    | Bordes suaves (decorativos) / borde de controles | `#D5DCE8` / `#6B7689` | — / 4,6:1 |
    | Foco `:focus-visible` | contorno 3 px `#DA101E` + halo blanco | 4,9:1 sobre el fondo |

    Nunca usar `#DA101E` para texto pequeño sobre fondos tintados: usar `#A90C17`.
    En alto contraste el emblema se muestra sobre una pastilla blanca (`padding: 4px 8px; border-radius: 8px`).
11. Imágenes y SVG informativos con `alt` / `role="img"` + `<title>`; decorativos con `alt=""` / `aria-hidden="true"`.
12. La información no depende solo del color (iconos + texto).
13. Gráficos con alternativa textual (tabla o resumen).
14. Al cambiar de pantalla se mueve el foco al `<h1>` y se anuncia el cambio.

## 4. Diseño responsive

- Mobile-first desde **320 px**; puntos de corte `48rem` (768 px, tableta) y `80rem` (1280 px, escritorio).
- **Cero desplazamiento horizontal**: `max-width: 100%`, `overflow-wrap: anywhere` en NIF/códigos, sin anchos fijos.
- Objetivos táctiles de **44 × 44 px** como mínimo.
- Las tablas se convierten en tarjetas apiladas por debajo de 640 px (`data-label` en cada celda).
- Probado al 200 % de zoom sin pérdida de contenido.

## 5. Protección de datos (RGPD · LOPDGDD · LSSI)

- Minimización: solo nombre/razón social, NIF, domicilio fiscal y email **opcional**. Nada más.
- Toda pantalla tiene en el `<footer>` enlaces a **Aviso legal** y **Política de privacidad** (marcados como borradores orientativos).
- Formularios de alta y donación: información básica de primera capa + casilla de consentimiento **desmarcada por defecto** que bloquea el envío.
- Se guarda la versión de la política aceptada y la marca temporal ISO (`Política v1.0-2026`).
- NIF enmascarado en listados (`****0001*`); completo solo en el certificado o tras pulsar «Mostrar».
- Nunca se registran datos personales en `console.*`.

## 6. Datos sintéticos y seguridad

- **Prohibido** usar datos personales o NIF reales. Solo NIF ficticios con dígito de control válido (`00000001R`, `G99999997`, `B99999997`…).
- Sin contraseñas, tokens ni API keys en el código. El PIN de demo se valida con **hash SHA-256 + sal** (Web Crypto API); nunca se compara en texto plano.
- Validar todas las entradas en el límite (formularios) y escapar los valores al generar CSV.
- No usar `dangerouslySetInnerHTML`.

## 7. Calidad

- Toda regla de negocio de `src/domain/` tiene test en Vitest (`*.test.ts`).
- Antes de dar una tarea por cerrada: `npm test` y `npm run build` sin errores.
- Commits pequeños y descriptivos en español.
