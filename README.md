# VetRed OTP Demo

Proyecto Angular standalone que simula el flujo de acceso a información compartible de una mascota mediante OTP enviado al correo del propietario.

## Qué incluye

- Angular standalone, sin Angular Material.
- Flujo por pasos:
  1. Búsqueda de mascota.
  2. Coincidencia con datos mínimos.
  3. Solicitud de OTP.
  4. Validación de OTP.
  5. Creación simulada de consentimiento.
  6. Visualización de información compartida.
  7. Auditoría simulada.
- Servicios mock para simular backend.
- Modelos TypeScript.
- Estilos SCSS responsive.

## Ejecutar

```bash
npm install
npm start
```

Luego abre:

```txt
http://localhost:4200
```

## Datos demo

Puedes buscar por cualquiera de estos valores:

```txt
MICRO-778899
Luna
juan@email.com
```

OTP demo válido:

```txt
734921
```

Cualquier otro OTP muestra el estado rechazado.

## Archivos principales

```txt
src/app/pages/acceso-mascota/acceso-mascota.component.ts
src/app/pages/acceso-mascota/acceso-mascota.component.html
src/app/pages/acceso-mascota/acceso-mascota.component.scss
src/app/core/services/mascota-access.service.ts
src/app/core/models/access-flow.models.ts
```
