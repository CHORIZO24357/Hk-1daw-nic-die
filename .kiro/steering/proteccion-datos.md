---
inclusion: fileMatch
fileMatchPattern: ["src/components/Formulario*.tsx", "src/pages/publico/MisDatos.tsx", "src/pages/publico/Privacidad.tsx", "src/pages/publico/AvisoLegal.tsx", "src/domain/rgpd.ts", "src/services/cripto.ts"]
---

# Protección de datos: RGPD, LOPDGDD y LSSI

## Información básica de primera capa (art. 13 RGPD y art. 11 LOPDGDD)

Debe aparecer junto a todo formulario que recoja datos personales:

- **Responsable:** Asociación Vida Única (NIF G99999997).
- **Finalidad:** gestionar la donación, emitir el certificado fiscal y presentar el Modelo 182.
- **Legitimación:** consentimiento (art. 6.1.a) y cumplimiento de obligación legal fiscal (art. 6.1.c).
- **Destinatarios:** Agencia Tributaria (Modelo 182). No hay transferencias internacionales.
- **Derechos:** acceso, rectificación, supresión, limitación, portabilidad y oposición (ARSULIPO) desde «Mis datos».
- **Más información:** enlace a la Política de privacidad.

## Consentimiento

- Casilla **desmarcada por defecto**; si no se marca, no se guarda nada.
- Registrar `{ version: "Política v1.0-2026", fechaISO, finalidad }` en el donante.
- Al retirar el consentimiento o suprimir datos se añade un registro con la acción y la fecha.

## Derechos (portal «Mis datos»)

- Identificación ligera de demo: NIF + código postal.
- Acceso: ver datos, donaciones y consentimientos.
- Portabilidad: exportar JSON legible.
- Rectificación: editar email y domicilio.
- Supresión: **anonimizar** (conserva importes sin datos identificativos, por la obligación fiscal de conservación, art. 17.3.b RGPD) o **eliminar todo**. Siempre con diálogo de confirmación accesible.

## Enmascaramiento

- `enmascararNif("00000001R") === "****0001*"`. Se usa en tablas, tarjetas y cuadro de mando.
- Mostrar completo solo en certificados o tras botón explícito con `aria-pressed`.

## LSSI

- Aviso legal con datos identificativos del titular (art. 10 LSSI).
- Solo almacenamiento local técnico (`localStorage`/`sessionStorage`) estrictamente necesario: exento de consentimiento (art. 22.2 LSSI), pero se informa en la política.
- Todos los textos legales se marcan como **borrador orientativo de demo**.

## Seguridad

- PIN del panel: `SHA-256(sal + ":" + pin)` con Web Crypto. Bloqueo temporal tras 5 intentos fallidos.
- En producción se recomienda PBKDF2/Argon2 y autenticación en servidor (se indica en el README).
