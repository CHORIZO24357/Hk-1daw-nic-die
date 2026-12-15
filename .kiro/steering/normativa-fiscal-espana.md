---
inclusion: fileMatch
fileMatchPattern: ["src/domain/**/*.ts", "src/services/pdf.ts", "src/pages/**/Certificado*.tsx", "src/pages/**/Modelo182*.tsx", "src/pages/**/Simulador*.tsx"]
---

# Normativa fiscal española aplicable

Referencia obligatoria al tocar lógica de certificados, deducciones, NIF o Modelo 182.
Los textos legales del certificado viven en `src/domain/certificado.ts` y se reutilizan en pantalla y en PDF: **no duplicarlos**.

## 1. Ley 49/2002, de 23 de diciembre

- **Art. 16** — Entidades beneficiarias del mecenazgo (asociaciones de utilidad pública acogidas al Título II, fundaciones, etc.).
- **Art. 17** — Donativos deducibles: donaciones dinerarias, puras, simples e **irrevocables**.
- **Art. 19** — Deducción en el IRPF (persona física).
- **Art. 20** — Deducción en el Impuesto sobre Sociedades (persona jurídica).
- **Art. 24** — Justificación mediante certificado. Contenido mínimo:
  1. NIF y datos de identificación personal de la persona donante y de la entidad donataria.
  2. Mención expresa de que la entidad está incluida entre las reguladas en el art. 16.
  3. Fecha e importe del donativo (si es dinerario).
  4. Destino que la entidad dará al objeto donado en cumplimiento de su finalidad específica.
  5. Mención expresa del carácter irrevocable de la donación, sin perjuicio de las normas imperativas civiles sobre revocación.
- Buenas prácticas adicionales en este proyecto: forma de pago, código único de certificado, fecha y lugar de emisión, bloque de firma y sello.
- Si la ficha de la entidad **no** confirma la acogida a la Ley 49/2002, la aplicación **no emite** certificados.

## 2. Porcentajes de deducción vigentes (RDL 6/2023, desde el ejercicio 2024)

### IRPF (art. 19)

| Tramo de la base de deducción | Porcentaje |
|---|---|
| Primeros 250 € | **80 %** (máx. 200 €) |
| Exceso sobre 250 € | **40 %** |
| Exceso sobre 250 € si es donante recurrente | **45 %** |

Límite: la base de deducción no puede superar el 10 % de la base liquidable (se avisa, no se calcula: no tenemos la renta).

### Impuesto sobre Sociedades (art. 20)

- **40 %** de la base; **50 %** si es recurrente. Límite del 15 % de la base imponible (se avisa).

### Criterio de recurrencia adoptado

Un donante es recurrente en el ejercicio `N` frente a **Vida Única** cuando:

```
Total(N-2) > 0  y  Total(N-1) >= Total(N-2)  y  Total(N) >= Total(N-1)
```

Solo cuentan donaciones **confirmadas** a esta misma entidad. Implementado en `esRecurrente()` de `src/domain/fiscal.ts`.

Redondeo: se calcula en céntimos y se redondea a 2 decimales (`Math.round`).

## 3. Modelo 182 (declaración informativa de donativos)

- Lo presenta la entidad en enero del año siguiente al ejercicio.
- Un registro por donante y ejercicio con el importe agregado.
- Exportación CSV del proyecto: separador `;`, UTF-8 con BOM, decimales con coma, columnas:
  `Ejercicio;NIF_Declarante;NIF_Donante;Apellidos_Nombre_RazonSocial;Codigo_Provincia;Clave;Importe_Total;Recurrencia;Porcentaje_Deduccion_Aplicable;Deduccion_Estimada_EUR`
- `Clave = A` (donativos del art. 17 Ley 49/2002 no incluidos en actividades prioritarias).
- `Codigo_Provincia` = dos primeras cifras del código postal (01–52).
- `Recurrencia` = `S` / `N`.
- Personas físicas: `80`, `80/40` o `80/45`. Personas jurídicas: `40` o `50`.
- Los donantes anonimizados (sin NIF) no se pueden declarar: se avisa en pantalla.

## 4. Validación de NIF / NIE / CIF

- **DNI**: 8 dígitos + letra. Letra = `TRWAGMYFPDXBNJZSQVHLCKE[número % 23]`.
- **NIE**: `X|Y|Z` + 7 dígitos + letra. Se sustituye X→0, Y→1, Z→2 y se aplica el algoritmo del DNI.
- **CIF**: letra de organización + 7 dígitos + control.
  - Suma A = dígitos en posiciones pares (2.ª, 4.ª, 6.ª).
  - Suma B = para posiciones impares, doblar y sumar sus cifras.
  - Control = `(10 - (A + B) % 10) % 10`. Letra de control = `JABCDEFGHI[control]`.
  - Letras `P, Q, R, S, N, W` → control letra. `A, B, E, H` → control número. Resto → cualquiera.
- Persona física ⇒ DNI/NIE. Persona jurídica ⇒ CIF.
