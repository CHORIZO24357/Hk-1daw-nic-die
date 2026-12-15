# Requisitos — Vida Única · Donaciones con certificado fiscal

> Notación **EARS** (Easy Approach to Requirements Syntax):
> *Ubicuo* «El sistema deberá…» · *Evento* «Cuando…, el sistema deberá…» · *Estado* «Mientras…, el sistema deberá…» · *No deseado* «Si…, entonces el sistema deberá…» · *Opcional* «Donde…, el sistema deberá…».
>
> Cada requisito tiene un identificador `REQ-XX` que se cita en `design.md`, `tasks.md`, en comentarios del código (`// REQ-XX`) y en los tests.

## Introducción

**Vida Única** es una asociación pequeña de Zaragoza que acompaña a personas y familias en situación de vulnerabilidad. Gestiona sus donaciones con hojas de cálculo y emite los certificados fiscales a mano cada enero, lo que le cuesta días de trabajo voluntario y provoca errores en el Modelo 182.

Este prototipo, 100 % local, sigue **un recorrido en cuatro pasos**:

1. **La ONG se da a conocer** (ficha → página pública de donaciones).
2. **La persona dona** (registro o identificación + donación).
3. **Descarga** su certificado (pantalla imprimible y PDF).
4. **Ve su impacto** (cuadro de mando y simulador de deducción).

## Glosario

| Término | Definición |
|---|---|
| Entidad | Asociación Vida Única, entidad donataria acogida a la Ley 49/2002. |
| Persona donante | Persona física o jurídica que dona dinero a la entidad. |
| Donación confirmada | Donación en dinero con estado `confirmada` (no anulada). |
| Ejercicio | Año natural fiscal (2024, 2025, 2026). |
| Donante recurrente | `Total(N-2) > 0 ∧ Total(N-1) ≥ Total(N-2) ∧ Total(N) ≥ Total(N-1)` a la misma entidad. |
| Cuota periódica | Compromiso de donación mensual, trimestral o anual. |
| Panel de gestión | Zona interna de la ONG protegida por PIN. |

## Niveles

| Nivel | Requisitos |
|---|---|
| Núcleo obligatorio | REQ-01 a REQ-07, REQ-14, REQ-16, REQ-17, REQ-21, REQ-22 |
| Mejoras | REQ-08, REQ-09, REQ-10 |
| Desafío | REQ-11, REQ-12, REQ-13 |
| Extras de accesibilidad | REQ-15 |
| Extras de protección de datos | REQ-04.4, REQ-18, REQ-19, REQ-20 |

---

## NÚCLEO OBLIGATORIO

### REQ-01 · Ficha de la entidad

**Historia:** Como responsable de Vida Única quiero mantener los datos oficiales de la asociación para que la página pública y los certificados sean siempre correctos.

1. El sistema deberá mostrar y permitir editar: denominación social, marca visible, NIF/CIF, domicilio fiscal (dirección, código postal, localidad, provincia), logotipo y su texto alternativo, misión, email, teléfono, destino de las donaciones, persona firmante y cargo, y confirmación de acogida a la Ley 49/2002.
2. Cuando se guarde la ficha, el sistema deberá validar el NIF/CIF con el algoritmo oficial de dígito de control de CIF.
3. Si el NIF/CIF no es válido o falta un campo obligatorio, entonces el sistema deberá impedir el guardado y mostrar el error junto al campo y en un resumen anunciado con `aria-live`.
4. Cuando se guarde la ficha, el sistema deberá actualizar de inmediato la página pública de donaciones y todos los certificados (que se generan siempre con los datos vigentes).
5. Si la entidad no confirma la acogida a la Ley 49/2002, entonces el sistema deberá impedir la emisión de certificados y explicar el motivo.
6. Donde se suba un logotipo propio (PNG, JPG o SVG ≤ 300 KB), el sistema deberá usarlo en la página pública y en el certificado; en otro caso usará el emblema oficial `public/logo-vida-unica.png`. Si la imagen no carga, mostrará las iniciales y el PDF se generará con el texto institucional.

### REQ-02 · Página pública de donaciones

**Historia:** Como persona que conoce Vida Única quiero entender qué hace y cómo donar en menos de un minuto.

1. El sistema deberá generar la página de inicio a partir de la ficha de la entidad: logotipo, marca, misión, contacto y mención de la Ley 49/2002.
2. El sistema deberá presentar el recorrido de cuatro pasos y un botón principal «Quiero donar a Vida Única».
3. El sistema deberá mostrar un ejemplo de ahorro fiscal («si donas 50 €, te cuesta 10 €»).

### REQ-03 · Alta y listado de donantes

**Historia:** Como ONG quiero registrar a las personas donantes con los datos mínimos que exige Hacienda.

1. El sistema deberá recoger exclusivamente: tipo (persona física / jurídica), nombre y apellidos o razón social, NIF/NIE/CIF, domicilio fiscal (dirección, código postal, localidad, provincia) y email opcional.
2. Cuando se introduzca un NIF, el sistema deberá validar formato y letra/dígito de control (DNI, NIE o CIF) y que el tipo de documento corresponda al tipo de persona.
3. Si el NIF ya existe, entonces el sistema deberá impedir el alta duplicada.
4. Cuando se introduzca un código postal válido, el sistema deberá proponer la provincia correspondiente.
5. El sistema deberá listar las personas donantes con nombre, NIF enmascarado, localidad, total donado y estado de recurrencia, en tabla (escritorio) o tarjetas (móvil), con búsqueda por nombre.

### REQ-04 · Consentimiento y minimización

1. El sistema deberá mostrar la información básica de protección de datos de primera capa junto a cada formulario de alta y de donación.
2. El sistema deberá mostrar la casilla de consentimiento **desmarcada** por defecto.
3. Si la casilla no está marcada, entonces el sistema deberá impedir guardar y explicar por qué.
4. Cuando se otorgue el consentimiento, el sistema deberá registrar la versión de la política aceptada (`Política v1.0-2026`), la finalidad y la marca temporal ISO 8601.

### REQ-05 · Registro de donaciones en dinero

1. El sistema deberá registrar: persona donante, fecha, importe en euros, forma de pago (*Transferencia bancaria*, *Tarjeta*, *Domiciliación bancaria*, *Bizum*) y modalidad (*Puntual* o *Periódica*: mensual, trimestral o anual).
2. Si el importe no es mayor que 0 o tiene más de 2 decimales, entonces el sistema deberá rechazarlo con un mensaje claro.
3. Si la fecha es posterior a hoy o anterior a 2000, entonces el sistema deberá rechazarla.
4. Cuando se registre una donación periódica, el sistema deberá crear la cuota periódica activa y calcular la fecha de la siguiente cuota.
5. Cuando se registre una donación, el sistema deberá asignarle un código de certificado único (`VU-AAAA-XXXXXX`).
6. Cuando la ONG anule una donación, el sistema deberá excluirla de certificados, totales y Modelo 182, previa confirmación.

### REQ-06 · Flujo de la persona donante

1. El sistema deberá ofrecer dos zonas diferenciadas: «Quiero donar» (persona donante) y «Gestión Vida Única» (ONG).
2. Cuando una persona inicie la donación, el sistema deberá permitirle identificarse (NIF + código postal) o registrarse.
3. Si el NIF y el código postal no coinciden con un donante registrado, entonces el sistema deberá mostrar un mensaje genérico que no revele si el NIF existe.
4. Cuando la donación se confirme, el sistema deberá mostrar al instante el enlace al certificado, el botón «Descargar PDF» y su deducción estimada.
5. El sistema deberá indicar claramente que el pago es simulado y que no se realiza ningún cobro real.

### REQ-07 · Certificado individual (art. 24 Ley 49/2002)

1. El sistema deberá generar, para cada donación confirmada, un certificado con:
   1. Denominación, NIF y domicilio fiscal de la entidad.
   2. Nombre o razón social, NIF y domicilio fiscal de la persona donante.
   3. Mención expresa de que la entidad está incluida entre las entidades beneficiarias del mecenazgo reguladas en el **artículo 16 de la Ley 49/2002, de 23 de diciembre**.
   4. Fecha, importe exacto y forma de pago.
   5. Destino que la entidad dará al importe en cumplimiento de su finalidad estatutaria.
   6. Mención expresa del **carácter irrevocable** de la donación, sin perjuicio de las normas imperativas civiles que regulan su revocación.
   7. Código único, fecha y lugar de emisión, y bloque de firma y sello.
2. Cuando se imprima, el sistema deberá ocultar navegación, barras y botones (`@media print`) y mostrar el certificado en blanco y negro en una página A4.
3. El sistema deberá mostrar el NIF completo solo dentro del certificado.
4. Si falta algún campo obligatorio del art. 24, entonces el sistema deberá avisar y no ofrecer la descarga.

---

## MEJORAS

### REQ-08 · Certificado anual por ejercicio

1. Cuando se seleccione persona donante y ejercicio (2024, 2025, 2026), el sistema deberá agrupar sus donaciones confirmadas de ese año en un único certificado art. 24 con tabla desglosada y total anual.
2. Si no hay donaciones en ese ejercicio, entonces el sistema deberá indicarlo y no generar el certificado.

### REQ-09 · Exportación a PDF

1. Cuando se pulse «Descargar PDF», el sistema deberá generar el PDF en el navegador con `jsPDF`, sin servidores externos.
2. El sistema deberá nombrar el fichero `Certificado_VidaUnica_<año>_<NIF>.pdf` (anual) o `Certificado_VidaUnica_<año>_<NIF>_<código>.pdf` (individual).
3. El PDF deberá contener exactamente los mismos textos legales que la versión en pantalla.

### REQ-10 · Donaciones periódicas e histórico

1. El sistema deberá mostrar una ficha por donante con el historial cronológico filtrable por ejercicio y los totales por año.
2. El sistema deberá listar sus cuotas periódicas con importe, periodicidad, próxima fecha y estado.
3. Cuando se pulse «Registrar siguiente cuota», el sistema deberá crear la donación con la fecha prevista y avanzar la próxima fecha según la periodicidad.
4. Mientras una cuota esté pausada, el sistema deberá deshabilitar el registro de la siguiente cuota.
5. Si la próxima fecha es futura, entonces el sistema deberá pedir confirmación antes de simular el cobro anticipado (la donación se registra con fecha de hoy).

---

## DESAFÍO

### REQ-11 · Simulador de deducción en el IRPF

1. El sistema deberá calcular la deducción estatal (RDL 6/2023): 80 % de los primeros 250 € (máx. 200 €), 40 % del exceso, 45 % del exceso si es recurrente.
2. Cuando se seleccione una persona donante, el sistema deberá detectar automáticamente su recurrencia con su histórico 2024–2026.
3. El sistema deberá mostrar: deducción total, desglose por tramo, coste real neto, porcentaje efectivo y barra de progreso hacia los 250 € del tramo del 80 %, con texto alternativo.
4. Cuando la persona introduzca «¿y si dono X € más?», el sistema deberá recalcular mostrando la diferencia y si mantiene o gana la recurrencia.
5. Donde la persona donante sea jurídica, el sistema deberá aplicar el Impuesto sobre Sociedades (40 % / 50 % recurrente).
6. El sistema deberá recordar los límites (10 % base liquidable IRPF / 15 % base imponible IS) y que es una estimación orientativa.

### REQ-12 · Exportación para el Modelo 182

1. Cuando se seleccione un ejercicio, el sistema deberá mostrar una vista previa agregada por donante (tabla en escritorio, tarjetas en móvil).
2. Cuando se pulse «Descargar CSV», el sistema deberá generar un fichero UTF-8 con BOM, separador `;` y columnas: `Ejercicio; NIF_Declarante; NIF_Donante; Apellidos_Nombre_RazonSocial; Codigo_Provincia; Clave; Importe_Total; Recurrencia; Porcentaje_Deduccion_Aplicable; Deduccion_Estimada_EUR`.
3. El sistema deberá calcular `Codigo_Provincia` con las dos primeras cifras del código postal y `Clave = A`.
4. Si hay donaciones de personas anonimizadas, entonces el sistema deberá excluirlas y avisar del número excluido.

### REQ-13 · Cuadro de mando de impacto

1. El sistema deberá mostrar, por ejercicio: total recaudado, número de donaciones, personas donantes, donación media, porcentaje de recurrentes, cuotas periódicas activas e ingreso anual comprometido, y deducciones fiscales estimadas.
2. El sistema deberá mostrar gráficos adaptables (por año, por mes y por forma de pago) con tabla alternativa.
3. El sistema deberá traducir lo recaudado a impacto social ilustrativo (cestas básicas, horas de acompañamiento).
4. El sistema deberá ofrecer una vista pública de impacto con datos agregados y sin datos personales.

---

## ACCESIBILIDAD Y RESPONSIVE

### REQ-14 · Accesibilidad mínima WCAG 2.1 AA

1. El sistema deberá declarar `lang="es"` y un `document.title` por pantalla.
2. El sistema deberá ser operable por completo con teclado (`Tab`, `Shift+Tab`, `Enter`, `Espacio`, `Escape`) con `:focus-visible` de alto contraste.
3. El sistema deberá cumplir contraste ≥ 4,5:1 en texto.
4. El sistema deberá asociar cada control con `<label for>` y agrupar opciones con `<fieldset>`/`<legend>`.
5. El sistema deberá dar texto alternativo a imágenes y SVG.
6. El sistema deberá usar encabezados jerárquicos y landmarks `<header>`, `<nav>`, `<main>`, `<footer>`.
7. El sistema deberá anunciar avisos y errores en una región `aria-live="polite"` / `role="status"`.
8. El sistema deberá ofrecer un enlace «Saltar al contenido principal».
9. Cuando cambie la pantalla, el sistema deberá mover el foco al `<h1>`.
10. El sistema deberá funcionar al 200 % de zoom sin pérdida de contenido.

### REQ-15 · Barra de accesibilidad

1. El sistema deberá mostrar una barra de accesibilidad visible y plegable (`aria-expanded`), que se cierra con `Escape`.
2. Cuando se active **Alto contraste**, el sistema deberá aplicar negro/blanco/amarillo.
3. Cuando se active **Lectura fácil**, el sistema deberá ampliar tipografía e interlineado y sustituir textos clave por versiones simplificadas.
4. Mientras el sistema operativo indique `prefers-reduced-motion: reduce` o se active **Reducir movimiento**, el sistema deberá eliminar animaciones y transiciones.
5. Cuando se pulse **Leer**, el sistema deberá leer en voz alta (`speechSynthesis`, `es-ES`) la pantalla actual o el certificado, con **Pausar/Reanudar** y **Detener**.
6. Si el navegador no soporta `speechSynthesis`, entonces el sistema deberá ocultar los botones de voz e indicarlo.
7. El sistema deberá recordar las preferencias en el dispositivo.

### REQ-16 · Diseño responsive

1. El sistema deberá adaptarse desde 320 px, con vista de tableta (768 px) y escritorio (≥ 1280 px), sin desplazamiento horizontal.
2. El sistema deberá ofrecer objetivos táctiles de al menos 44 × 44 px.
3. Mientras el ancho sea inferior a 640 px, el sistema deberá mostrar las tablas como tarjetas apiladas.
4. El sistema deberá dibujar los gráficos en SVG escalable con alternativa textual.

---

## PROTECCIÓN DE DATOS

### REQ-17 · Textos legales

1. El sistema deberá enlazar Aviso legal y Política de privacidad en el `<footer>` de todas las vistas.
2. El sistema deberá indicar que los textos son borradores orientativos de demostración.
3. La política deberá informar del uso exclusivo de almacenamiento local técnico (LSSI art. 22.2).

### REQ-18 · Portal de derechos (ARSULIPO)

1. Cuando una persona se identifique en «Mis datos», el sistema deberá mostrarle sus datos, donaciones y consentimientos registrados.
2. Cuando pulse «Exportar mis datos», el sistema deberá descargar un JSON con sus datos y donaciones.
3. Cuando rectifique email o domicilio, el sistema deberá validar y guardar los cambios.
4. Cuando solicite la supresión, el sistema deberá ofrecer **anonimizar** (conserva importes sin datos identificativos) o **eliminar todo**, tras un diálogo de confirmación accesible.
5. El sistema deberá registrar la acción ejercida con fecha.

### REQ-19 · Enmascaramiento de datos

1. El sistema deberá mostrar el NIF enmascarado (`****0001*`) en listados, tarjetas y cuadro de mando.
2. Cuando se pulse «Mostrar NIF», el sistema deberá revelarlo (botón con `aria-pressed`) y volver a ocultarlo al pulsar de nuevo.

### REQ-20 · Acceso al panel con PIN cifrado

1. Donde la protección esté activada, el sistema deberá pedir un PIN para entrar al panel de gestión.
2. El sistema deberá validar el PIN comparando `SHA-256(sal:pin)` calculado con Web Crypto, nunca el texto plano.
3. Si se producen 5 intentos fallidos, entonces el sistema deberá bloquear el acceso durante 30 segundos.
4. El sistema deberá mostrar un aviso de demo con el PIN público de demostración y un botón de acceso rápido para el jurado.
5. Cuando la ONG cambie el PIN, el sistema deberá guardar solo la nueva sal y el hash.

---

## DATOS Y CALIDAD

### REQ-21 · Datos sintéticos y restauración de la demo

1. El sistema deberá precargar `data/datos_sinteticos.json` en `localStorage` la primera vez.
2. El sistema deberá incluir al menos 6 donantes ficticios que cubran: recurrente 80 % + 45 % (`00000001R`), no recurrente > 250 € (`00000002W`), ≤ 250 € (`00000003A`), cuota mensual activa (`00000004G`), bajada de importe (`00000005M`) y empresa (`B99999997`).
3. Cuando se pulse «Restaurar datos de demo» y se confirme, el sistema deberá reemplazar el estado por el dataset original.
4. Si los datos de `localStorage` están corruptos o son de otra versión, entonces el sistema deberá cargar el dataset original y avisar.

### REQ-22 · Calidad, seguridad y despliegue

1. El sistema deberá funcionar 100 % en local sin servicios externos, API keys ni contraseñas en claro.
2. El sistema deberá compilar sin errores con `npm run build` (`base: './'`).
3. El sistema deberá tener tests unitarios (Vitest) para NIF, IRPF + recurrencia, campos art. 24, Modelo 182, enmascaramiento, hash y datos sintéticos.
