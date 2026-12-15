# Pitch · Vida Única (3 minutos)

**Formato:** demo en vivo con datos ficticios, alternando escritorio y vista móvil (DevTools a 390 px).
**Preparación:** `npm run preview`, pulsar «Restaurar datos de demo», tener dos pestañas: `#/` (escritorio) y `#/donar` (móvil).

---

## Guion cronometrado

### 0:00 – 0:25 · A quién ayuda y qué problema resuelve

> «Vida Única es una asociación pequeña de Zaragoza. Cada enero, una voluntaria pasa días haciendo certificados de donación a mano y cuadrando el Modelo 182 en Excel. Si se equivoca, la persona donante pierde su deducción y la ONG pierde su confianza.
> Hemos construido una herramienta que lo resuelve en cuatro pasos y que funciona en cualquier ordenador, sin servidores ni cuotas.»

### 0:25 – 1:30 · Demo: un recorrido, cuatro pasos (móvil)

1. **La ONG se da a conocer** (10 s). Página de inicio generada con la ficha: misión, Ley 49/2002 y «si donas 50 €, te cuesta 10 €».
2. **La persona dona** (25 s). «Quiero donar» → `00000001R` + `50001` → 50 €. Pulsar «Confirmar» **sin** la casilla: el formulario no deja guardar (RGPD). Marcarla y confirmar. Se ve la deducción estimada en directo.
3. **Descarga** (15 s). «Descargar PDF»: `Certificado_VidaUnica_2026_00000001R_….pdf`, con las siete menciones del artículo 24.
4. **Ve su impacto** (15 s). «Tu impacto»: cestas básicas equivalentes y cuánto le devuelve Hacienda.

### 1:30 – 2:15 · Demo: panel de la ONG (escritorio)

- «Gestión» → **Acceso rápido para el jurado** (PIN comprobado con SHA-256, nunca en claro).
- **Carmen** (`00000004G`): hoy no es recurrente (lleva 275 € y el año pasado donó 300 €). Pulsar **«Registrar siguiente cuota»** → aviso: *«pasa a ser donante recurrente»*. El simulador cambia del 40 % al **45 %**.
- **Modelo 182** → «Descargar CSV» listo para Excel, con provincia, recurrencia S/N y porcentaje. Los NIF aparecen enmascarados `****0001*`.

### 2:15 – 2:40 · Accesibilidad y privacidad

- Barra de accesibilidad: **alto contraste + lectura fácil**, después **Leer** (voz del navegador en español) sobre el certificado. Todo se maneja con teclado.
- «Mis datos»: exportar JSON y **anonimizar** con confirmación. Los importes se conservan para Hacienda.

### 2:40 – 3:00 · Cómo se ha construido e impacto

> «Lo hemos hecho Spec-Driven con Kiro: reglas de steering para idioma, WCAG y normativa fiscal; 22 requisitos EARS trazados hasta el código y los tests; hooks que pasan los 132 tests al tocar la lógica fiscal y vigilan secretos y README; y una skill que audita accesibilidad y RGPD. axe-core: cero incidencias en las 16 pantallas.
> Una ONG pequeña pasa de días de trabajo a minutos, y cada persona donante sabe al momento cuánto le cuesta de verdad ayudar. Así, ayudar es más fácil.»

---

## Preguntas probables del jurado

| Pregunta | Respuesta breve |
|---|---|
| ¿El certificado es válido para Hacienda? | Incluye todo lo que exige el art. 24 de la Ley 49/2002: NIF y datos de ambas partes, mención del art. 16, fecha, importe, destino e irrevocabilidad. Además añade forma de pago, código único y firma. Un test comprueba cada campo, y si falta alguno no se emite. |
| ¿Cómo se detecta la recurrencia? | Con el histórico real de donaciones confirmadas: N-2 > 0, N-1 ≥ N-2 y N ≥ N-1. Pablo (bajó en 2025) demuestra que no la detecta en falso, y Carmen que se gana al completar el año. |
| ¿Y las empresas? | Se detectan por el CIF y se calcula el Impuesto sobre Sociedades: 40 %, o 50 % si son recurrentes. |
| ¿Por qué sin servidor? | Para una ONG pequeña significa coste cero y ningún dato fuera del ordenador. Para producción, la arquitectura separa el dominio (puro y testeado) del almacenamiento, así que cambiar `localStorage` por una API solo afecta a `services/`. |
| ¿Es seguro el PIN? | Se guarda como SHA-256 con sal, se compara en tiempo constante y se bloquea tras 5 fallos. Es una demo: en producción usaríamos usuarios personales en servidor con PBKDF2 o Argon2. |
| ¿Qué pasa si alguien pide borrar sus datos? | Puede anonimizar (los importes se conservan sin identificarle, por la obligación fiscal del art. 17.3.b RGPD) o eliminarlo todo. El Modelo 182 avisa de las donaciones anonimizadas que no puede declarar. |
| ¿Cómo habéis usado Kiro? | Steering `always` y `fileMatch`, specs con requisitos EARS, diseño y tareas trazadas, tres hooks (tests fiscales, seguridad/README y auditoría manual) y una skill de auditoría. Ver `.kiro/`. |
| ¿Cómo habéis probado la accesibilidad? | axe-core en las 16 rutas a 320 px y con los modos activados, medición de scroll horizontal a 320, 768 y 1280 px, objetivos de 44 px, prueba de teclado y `Escape`, y lector de pantalla. |
| ¿Datos reales? | Ninguno. Los NIF son patrones ficticios con dígito de control válido, generados por `scripts/generar_datos_sinteticos.mjs`, y un test comprueba que son válidos. |
