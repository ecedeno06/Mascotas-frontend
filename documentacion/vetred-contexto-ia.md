# VetRed OTP Demo — Código fuente completo con contexto

> Proyecto Angular 18 standalone. Prototipo de acceso a información de mascota
> mediante OTP enviado al correo del propietario, con gestión de mascotas afiliadas.
>
> **Stack:** Angular 18 · Signals · Standalone components · SCSS · TypeScript 5.5
>
> **Datos demo:** buscar con `MICRO-778899`, `Luna` o `juan@email.com` · OTP válido: `734921`

---

## Árbol de componentes

```
AppComponent  (router-outlet)
└── AccesoMascotaComponent  [tab: mascotas | afiliacion]
    ├── MascotasTabComponent
    │   ├── MascotasListComponent       ← tabla filtrable + voz
    │   └── MascotaDetailComponent      ← panel detalle con sub-tabs
    └── AfiliacionFlowComponent  [sub-tab: otp | registro]
        ├── AfiliacionOtpComponent      ← flujo OTP de 5 pasos
        │   └── FlowStepsComponent      ← barra de progreso (presentacional)
        └── AfiliacionRegistroComponent ← formulario nueva mascota/propietario
```

## Servicios

```
MascotaAccessService   ← lógica de negocio mock (búsqueda, OTP, consentimiento, auditoría)
SpeechRecognitionService ← Web Speech API encapsulada
```

## Modelos centrales (access-flow.models.ts)

```
PasoFlujo            → 'busqueda' | 'coincidencia' | 'otp-enviado' | 'autorizado' | 'rechazado'
MascotaCoincidencia  → resultado enmascarado de búsqueda en la red
PropietarioResumen   → datos parciales del propietario antes del consentimiento
InformacionCompartida → vacunas, alergias, condiciones, medicación, resumen clínico
ConsentimientoSimulado → registro del consentimiento OTP con alcance y expiración
AuditoriaAcceso      → log de cada intento de acceso
MascotaAfiliada      → entidad completa para la tabla de mascotas (estado: Origen | Afiliada)
```

---

## `package.json`

**Qué hace:** Manifiesto del proyecto. Define el nombre (`vetred-otp-demo`), versión, scripts (`start`, `build`, `test`) y dependencias. Angular 18, RxJS 7.8, Zone.js. Sin librerías de UI externas.

**Quién lo invoca:** Node/npm al instalar o ejecutar el proyecto.

**Quién lo usa:** Angular CLI para compilar y servir la aplicación.

```json
{
  "name": "vetred-otp-demo",
  "version": "1.0.0",
  "description": "Prototipo Angular standalone para flujo de acceso a información de mascota mediante OTP enviado al correo del propietario.",
  "scripts": {
    "ng": "ng",
    "start": "ng serve",
    "build": "ng build",
    "watch": "ng build --watch --configuration development",
    "test": "ng test"
  },
  "private": true,
  "dependencies": {
    "@angular/animations": "^18.2.0",
    "@angular/common": "^18.2.0",
    "@angular/compiler": "^18.2.0",
    "@angular/core": "^18.2.0",
    "@angular/forms": "^18.2.0",
    "@angular/platform-browser": "^18.2.0",
    "@angular/platform-browser-dynamic": "^18.2.0",
    "@angular/router": "^18.2.0",
    "rxjs": "~7.8.1",
    "tslib": "^2.6.2",
    "zone.js": "~0.14.10"
  },
  "devDependencies": {
    "@angular-devkit/build-angular": "^18.2.0",
    "@angular/cli": "^18.2.0",
    "@angular/compiler-cli": "^18.2.0",
    "typescript": "~5.5.4"
  }
}

```

---

## `angular.json`

**Qué hace:** Configuración del workspace Angular. Define el proyecto, rutas de entrada (`src/index.html`, `src/main.ts`), estilos globales (`src/styles.scss`) y opciones de build.

**Quién lo invoca:** Angular CLI (`ng serve`, `ng build`).

**Quién lo usa:** Toda la toolchain de compilación; no lo importa ningún componente directamente.

```json
{
  "$schema": "./node_modules/@angular/cli/lib/config/schema.json",
  "version": 1,
  "newProjectRoot": "projects",
  "projects": {
    "vetred-otp-demo": {
      "projectType": "application",
      "schematics": {
        "@schematics/angular:component": {
          "style": "scss"
        }
      },
      "root": "",
      "sourceRoot": "src",
      "prefix": "app",
      "architect": {
        "build": {
          "builder": "@angular-devkit/build-angular:application",
          "options": {
            "outputPath": "dist/vetred-otp-demo",
            "index": "src/index.html",
            "browser": "src/main.ts",
            "polyfills": ["zone.js"],
            "tsConfig": "tsconfig.app.json",
            "inlineStyleLanguage": "scss",
            "assets": [
              {
                "glob": "**/*",
                "input": "src/assets",
                "output": "assets"
              }
            ],
            "styles": ["src/styles.scss"],
            "scripts": []
          },
          "configurations": {
            "production": {
              "budgets": [
                {
                  "type": "initial",
                  "maximumWarning": "500kB",
                  "maximumError": "1MB"
                },
                {
                  "type": "anyComponentStyle",
                  "maximumWarning": "4kB",
                  "maximumError": "8kB"
                }
              ],
              "outputHashing": "all"
            },
            "development": {
              "optimization": false,
              "extractLicenses": false,
              "sourceMap": true
            }
          },
          "defaultConfiguration": "development"
        },
        "serve": {
          "builder": "@angular-devkit/build-angular:dev-server",
          "configurations": {
            "production": {
              "buildTarget": "vetred-otp-demo:build:production"
            },
            "development": {
              "buildTarget": "vetred-otp-demo:build:development"
            }
          },
          "defaultConfiguration": "development"
        },
        "extract-i18n": {
          "builder": "@angular-devkit/build-angular:extract-i18n"
        },
        "test": {
          "builder": "@angular-devkit/build-angular:karma",
          "options": {
            "polyfills": ["zone.js", "zone.js/testing"],
            "tsConfig": "tsconfig.spec.json",
            "inlineStyleLanguage": "scss",
            "assets": [
              {
                "glob": "**/*",
                "input": "src/assets",
                "output": "assets"
              }
            ],
            "styles": ["src/styles.scss"],
            "scripts": []
          }
        }
      }
    }
  }
}

```

---

## `tsconfig.json`

**Qué hace:** Configuración base de TypeScript. Habilita `strict`, `target ES2022`, decoradores y rutas. Los demás tsconfig (`tsconfig.app.json`, `tsconfig.spec.json`) lo extienden.

**Quién lo invoca:** TypeScript compiler y Angular CLI.

**Quién lo usa:** `tsconfig.app.json` lo extiende para el build de producción.

```json
{
  "compileOnSave": false,
  "compilerOptions": {
    "outDir": "./dist/out-tsc",
    "strict": true,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "esModuleInterop": true,
    "sourceMap": true,
    "declaration": false,
    "experimentalDecorators": true,
    "moduleResolution": "bundler",
    "importHelpers": true,
    "target": "ES2022",
    "module": "ES2022",
    "lib": ["ES2022", "dom"]
  },
  "angularCompilerOptions": {
    "enableI18nLegacyMessageIdFormat": false,
    "strictInjectionParameters": true,
    "strictInputAccessModifiers": true,
    "strictTemplates": true
  }
}

```

---

## `src/index.html`

**Qué hace:** HTML raíz de la SPA. Contiene `<app-root>` donde Angular monta la aplicación. Define charset, viewport y el título base.

**Quién lo invoca:** El navegador lo carga directamente como punto de entrada.

**Quién lo usa:** `src/main.ts` bootstrapea Angular dentro de `<app-root>`.

```html
<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <title>VetRed OTP Demo</title>
    <base href="/">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="Prototipo de autorización OTP para red veterinaria">
  </head>
  <body>
    <app-root></app-root>
  </body>
</html>

```

---

## `src/main.ts`

**Qué hace:** Bootstrap de la aplicación Angular standalone. Llama a `bootstrapApplication(AppComponent, appConfig)`. No hay `AppModule`.

**Quién lo invoca:** Angular CLI lo ejecuta primero al iniciar la app.

**Quién lo usa:** `AppComponent` como raíz y `appConfig` para los providers globales (router).

```typescript
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

bootstrapApplication(AppComponent, appConfig).catch((err) => console.error(err));

```

---

## `src/styles.scss`

**Qué hace:** Estilos globales de la aplicación. Define variables CSS (`--color-primary`, `--surface`, etc.), reset base, tipografía y clases utilitarias compartidas (`alert`, `badge`, `primary-btn`, etc.).

**Quién lo invoca:** Angular CLI lo inyecta globalmente en todos los componentes.

**Quién lo usa:** Todos los componentes heredan estas variables y clases base.

```scss
:root {
  --primary-color: #3b82f6;
  --primary-rgb: 59, 130, 246;
  --secondary-color: #94a3b8;
  --accent-color: #f59e0b;
  --bg-color: #020617;
  --surface-color: #0f172a;
  --surface-raised: #1e293b;
  --border-color: rgba(148, 163, 184, 0.2);
  --border-strong: rgba(148, 163, 184, 0.35);
  --text-main: #f1f5f9;
  --text-muted: #94a3b8;

  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(148, 163, 184, 0.06);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(148, 163, 184, 0.08);
  --shadow-lg: 0 10px 30px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(148, 163, 184, 0.1);
  --shadow-xl: 0 20px 50px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(148, 163, 184, 0.1);
  --shadow-glow: 0 0 20px rgba(59, 130, 246, 0.15);

  --glass-bg: rgba(15, 23, 42, 0.8);
  --glass-border: rgba(148, 163, 184, 0.15);
}

* {
  box-sizing: border-box;
}

html,
body {
  min-height: 100%;
  margin: 0;
}

body {
  background: #020617;
  color: #f1f5f9;
}

button,
input,
select,
textarea {
  font: inherit;
  color: inherit;
}

```

---

## `src/app/app.routes.ts`

**Qué hace:** Definición de rutas. Solo tiene dos entradas: `/` → `AccesoMascotaComponent` y `**` → redirige a `/`. Toda la app vive en una sola ruta.

**Quién lo invoca:** `app.config.ts` lo pasa a `provideRouter()`.

**Quién lo usa:** Angular Router para resolver qué componente mostrar según la URL.

```typescript
import { Routes } from '@angular/router';
import { AccesoMascotaComponent } from './pages/acceso-mascota/acceso-mascota.component';

export const routes: Routes = [
  {
    path: '',
    component: AccesoMascotaComponent,
    title: 'VetRed | Acceso por OTP',
  },
  {
    path: '**',
    redirectTo: '',
  },
];

```

---

## `src/app/app.config.ts`

**Qué hace:** Configuración de providers globales de la app standalone. Registra el router con `provideRouter(routes)`. Punto donde se agregarían `provideHttpClient()`, `provideAnimations()`, etc. en el futuro.

**Quién lo invoca:** `src/main.ts` al hacer `bootstrapApplication(AppComponent, appConfig)`.

**Quién lo usa:** Inyecta el router en toda la aplicación.

```typescript
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes)],
};

```

---

## `src/app/app.component.ts`

**Qué hace:** Componente raíz mínimo. Solo renderiza `<router-outlet>` para que el router muestre `AccesoMascotaComponent`. No tiene lógica propia.

**Quién lo invoca:** `main.ts` lo bootstrapea como raíz.

**Quién lo usa:** El router inyecta `AccesoMascotaComponent` dentro de su `<router-outlet>`.

```typescript
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
export class AppComponent {}

```

---

## `src/app/core/models/access-flow.models.ts`

**Qué hace:** Tipos e interfaces centrales del dominio. Define: `PasoFlujo` (unión de estados del flujo OTP), `MascotaCoincidencia`, `PropietarioResumen`, `VacunaCompartida`, `InformacionCompartida`, `ConsentimientoSimulado`, `AuditoriaAcceso`, `ResultadoBusqueda` y `MascotaAfiliada`.

**Quién lo invoca:** No se 'invoca'; es importado como tipos TypeScript.

**Quién lo usa:** `MascotaAccessService`, `AfiliacionOtpComponent`, `AfiliacionRegistroComponent`, `MascotasTabComponent`, `MascotaDetailComponent`, `FlowStepsComponent` y el archivo mock.

```typescript
export type PasoFlujo =
  | 'busqueda'
  | 'coincidencia'
  | 'otp-enviado'
  | 'autorizado'
  | 'rechazado';

export interface MascotaCoincidencia {
  id: string;
  nombre: string;
  especie: string;
  raza: string;
  sexo: string;
  microchip: string;
  microchipMasked: string;
}

export interface PropietarioResumen {
  id: string;
  nombre: string;
  correo: string;
  correoMasked: string;
  telefono: string;
}

export interface VacunaCompartida {
  nombre: string;
  fechaAplicacion: string;
  proximaDosis: string;
  lote?: string;
}

export interface InformacionCompartida {
  vacunas: VacunaCompartida[];
  alergias: string[];
  condiciones: string[];
  medicacion: string[];
  resumenClinico: string;
  documentos: string[];
}

export interface ConsentimientoSimulado {
  id: string;
  mascotaId: string;
  propietarioId: string;
  veterinariaSolicitanteId: string;
  metodoAutorizacion: 'OTP_EMAIL';
  alcance: string[];
  fechaAutorizacion: string;
  fechaExpiracion: string;
  estado: 'activo';
}

export interface AuditoriaAcceso {
  id: string;
  usuario: string;
  veterinaria: string;
  accion: string;
  motivo: string;
  fecha: string;
  resultado: string;
}

export interface ResultadoBusqueda {
  encontrado: boolean;
  mascota?: MascotaCoincidencia;
  propietario?: PropietarioResumen;
}

export interface MascotaAfiliada {
  id: string;
  nombre: string;
  especie: string;
  raza: string;
  propietario: string;
  microchip: string;
  estado: 'Origen' | 'Afiliada';
  fechaAfiliacion: string;
  codigo_qr: string
}

```

---

## `src/app/core/services/mascota-access.service.ts`

**Qué hace:** Servicio central que simula el backend. Expone: `buscarMascota(criterio)` (busca por microchip, nombre o email), `enviarOtp()` (retorna el OTP demo `734921`), `validarOtp(otp)`, `obtenerInformacionCompartida()`, `crearConsentimiento()` y `crearAuditoria()`. Todos los datos son mock hardcodeados.

**Quién lo invoca:** Angular lo instancia automáticamente (`providedIn: 'root'`) al primer inject.

**Quién lo usa:** `AfiliacionOtpComponent` (flujo completo OTP) y `AfiliacionRegistroComponent` (búsqueda de propietario).

```typescript
import { Injectable } from '@angular/core';
import {
  AuditoriaAcceso,
  ConsentimientoSimulado,
  InformacionCompartida,
  MascotaCoincidencia,
  PropietarioResumen,
  ResultadoBusqueda,
} from '../models/access-flow.models';

@Injectable({ providedIn: 'root' })
export class MascotaAccessService {
  private readonly otpValido = '734921';

  readonly veterinariaSolicitante = 'VetSalud Panamá';
  readonly usuarioSolicitante = 'Dra. Ana Martínez';

  private readonly mascotaDemo: MascotaCoincidencia = {
    id: 'masc_001',
    nombre: 'Luna',
    especie: 'Canino',
    raza: 'Poodle',
    sexo: 'Hembra',
    microchip: 'MICRO-778899',
    microchipMasked: '********8899',
  };

  private readonly propietarioDemo: PropietarioResumen = {
    id: 'prop_001',
    nombre: 'Juan Pérez',
    correo: 'juan@email.com',
    correoMasked: 'j***@email.com',
    telefono: '+507 6000-0000',
  };

  buscarMascota(criterio: string): ResultadoBusqueda {
    const normalizado = criterio.trim().toLowerCase();
    const coincidencias = ['micro-778899', 'luna', 'juan@email.com'];

    if (!normalizado || !coincidencias.includes(normalizado)) {
      return { encontrado: false };
    }

    return {
      encontrado: true,
      mascota: this.mascotaDemo,
      propietario: this.propietarioDemo,
    };
  }

  enviarOtp(): { enviado: boolean; otpDemo: string; venceEnMinutos: number } {
    return {
      enviado: true,
      otpDemo: this.otpValido,
      venceEnMinutos: 10,
    };
  }

  validarOtp(otp: string): boolean {
    return otp.trim() === this.otpValido;
  }

  obtenerInformacionCompartida(): InformacionCompartida {
    return {
      vacunas: [
        {
          nombre: 'Rabia',
          fechaAplicacion: '10/02/2026',
          proximaDosis: '10/02/2027',
          lote: 'RAB-2026-0192',
        },
        {
          nombre: 'Múltiple canina',
          fechaAplicacion: '15/03/2026',
          proximaDosis: '15/03/2027',
          lote: 'MC-2026-4410',
        },
      ],
      alergias: ['No reportadas'],
      condiciones: ['Sin condiciones crónicas registradas'],
      medicacion: ['Sin medicación activa'],
      resumenClinico:
        'Paciente canino hembra con esquema de vacunación vigente. Sin alergias reportadas. Antecedente de gastritis leve resuelta con tratamiento ambulatorio.',
      documentos: ['Carnet de vacunas', 'Certificado de rabia vigente'],
    };
  }

  crearConsentimiento(mascotaId: string, propietarioId: string): ConsentimientoSimulado {
    return {
      id: 'cons_001',
      mascotaId,
      propietarioId,
      veterinariaSolicitanteId: 'vet_B',
      metodoAutorizacion: 'OTP_EMAIL',
      alcance: [
        'datos_basicos_mascota',
        'datos_contacto_propietario',
        'vacunas',
        'alergias',
        'condiciones_importantes',
        'medicacion_activa',
        'resumen_clinico',
        'documentos_compartibles',
      ],
      fechaAutorizacion: new Date().toISOString(),
      fechaExpiracion: this.sumarMeses(6).toISOString(),
      estado: 'activo',
    };
  }

  crearAuditoria(resultado: 'autorizado' | 'rechazado'): AuditoriaAcceso {
    return {
      id: 'audit_001',
      usuario: this.usuarioSolicitante,
      veterinaria: this.veterinariaSolicitante,
      accion: resultado === 'autorizado' ? 'ver_resumen_clinico' : 'validar_otp',
      motivo: 'consentimiento_otp_email',
      fecha: new Date().toLocaleString('es-PA'),
      resultado,
    };
  }

  private sumarMeses(meses: number): Date {
    const fecha = new Date();
    fecha.setMonth(fecha.getMonth() + meses);
    return fecha;
  }
}

```

---

## `src/app/pages/acceso-mascota/acceso-mascota.component.ts`

**Qué hace:** Componente página raíz. Maneja el signal `tabActual` ('mascotas' | 'afiliacion') que alterna entre las dos secciones principales. No tiene lógica de negocio propia.

**Quién lo invoca:** El router lo monta en `<router-outlet>` al entrar a `/`.

**Quién lo usa:** `MascotasTabComponent` y `AfiliacionFlowComponent` según el tab activo.

```typescript
import { Component, signal } from '@angular/core';
import { AfiliacionFlowComponent } from './components/afiliacion-flow/afiliacion-flow.component';
import { MascotasTabComponent } from './components/mascotas-tab/mascotas-tab.component';

@Component({
  selector: 'app-acceso-mascota',
  standalone: true,
  imports: [MascotasTabComponent, AfiliacionFlowComponent],
  templateUrl: './acceso-mascota.component.html',
  styleUrl: './acceso-mascota.component.scss',
})
export class AccesoMascotaComponent {
  tabActual = signal<'mascotas' | 'afiliacion'>('mascotas');
}

```

---

## `src/app/pages/acceso-mascota/acceso-mascota.component.html`

**Qué hace:** Template de la página raíz. Renderiza la barra de tabs (Mascotas / Afiliación) y condicionalmente muestra `<app-mascotas-tab>` o `<app-afiliacion-flow>` según `tabActual()`.

**Quién lo invoca:** `AccesoMascotaComponent` lo carga como su template.

**Quién lo usa:** Instancia `MascotasTabComponent` y `AfiliacionFlowComponent`.

```html
<section class="page-shell">
  <nav class="tabs-container">
    <button
      class="tab-btn"
      [class.active]="tabActual() === 'mascotas'"
      type="button"
      (click)="tabActual.set('mascotas')"
    >
      Mascotas
    </button>

    <button
      class="tab-btn"
      [class.active]="tabActual() === 'afiliacion'"
      type="button"
      (click)="tabActual.set('afiliacion')"
    >
      Afiliación
    </button>
  </nav>

  @if (tabActual() === 'mascotas') {
    <app-mascotas-tab />
  } @else {
    <app-afiliacion-flow />
  }
</section>

```

---

## `src/app/pages/acceso-mascota/acceso-mascota.component.scss`

**Qué hace:** Estilos del shell de la página: `.page-shell`, `.tabs-container` y `.tab-btn`. Define la apariencia de la barra de navegación principal entre tabs.

**Quién lo invoca:** Angular lo encapsula en `AccesoMascotaComponent`.

**Quién lo usa:** Solo aplica a los elementos del template de este componente.

```scss
@use './acceso-mascota.shared';

```

---

## `src/app/pages/acceso-mascota/acceso-mascota.shared.scss`

**Qué hace:** Librería SCSS compartida entre todos los componentes de la página `acceso-mascota`. Contiene: variables, mixins, estilos de `.panel`, `.hero`, `.layout`, `.side-panel`, `.pet-card`, `.flow-steps`, `.alert`, `.form-field`, `.primary-btn`, `.secondary-btn`, animaciones, y estilos responsive.

**Quién lo invoca:** Cada componente hijo lo importa con `@use` o `@import` en su propio `.scss`.

**Quién lo usa:** Todos los componentes bajo `acceso-mascota/components/`.

```scss
// Tokens are defined globally in styles.scss

.page-shell {
  min-height: 100vh;
  padding: 2rem;
  color: var(--text-main);
  background:
    radial-gradient(circle at top left, rgba(var(--primary-rgb), 0.12), transparent 40rem),
    radial-gradient(circle at bottom right, rgba(245, 158, 11, 0.06), transparent 40rem),
    var(--bg-color);
  font-family: 'Inter', system-ui, sans-serif;
}

.hero,
.flow-steps,
.layout,
.tabs-container {
  width: min(1180px, 100%);
  margin-inline: auto;
}

.tabs-container {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 2.5rem;
  padding: 0.4rem;
  background: var(--surface-color);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  width: fit-content;
  box-shadow: var(--shadow-md);
}

.tab-btn {
  padding: 0.6rem 1.75rem;
  border: 1px solid transparent;
  border-radius: 12px;
  background: transparent;
  color: var(--text-muted);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);

  &:hover {
    background: var(--surface-raised);
    color: var(--text-main);
    border-color: var(--border-color);
  }

  &.active {
    background: var(--surface-raised);
    color: var(--primary-color);
    border-color: var(--primary-color);
    box-shadow: var(--shadow-glow);
  }
}

.hero {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1.5rem;
  margin-bottom: 1.25rem;

  h1 {
    margin: 0.25rem 0;
    max-width: 820px;
 font-size: clamp(1rem, 2vw, 1.5rem);
    line-height: 1.05;
  }
}

.hero-text {
  max-width: 760px;
  margin: 0;
  color: var(--text-muted);
  line-height: 1.65;
}

.eyebrow {
  margin: 0 0 0.3rem;
  color: var(--primary-color);
  font-size: 0.6rem;
  font-weight: 850;
  letter-spacing: 0.09em;
  text-transform: uppercase;
}

.tenant-card {
  min-width: 260px;
  padding: 1rem;
  border: 1px solid var(--border-strong);
  border-radius: 20px;
  background: var(--surface-raised);
  box-shadow: var(--shadow-lg);

  span,
  small {
    display: block;
    color: var(--text-muted);
  }

  strong {
    display: block;
    margin: 0.25rem 0;
    font-size: 0.7rem;
  }
}

.flow-steps {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.step {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.75rem 0.9rem;
  border: 1px solid var(--border-color);
  border-radius: 999px;
  background: var(--surface-color);
  color: var(--text-muted);
  font-weight: 800;

  span {
    display: grid;
    width: 28px;
    height: 28px;
    place-items: center;
    border-radius: 999px;
    background: var(--surface-raised);
    color: var(--text-muted);
    font-size: 0.65rem;
  }

  &.active {
    border-color: var(--primary-color);
    background: rgba(var(--primary-rgb), 0.1);
    color: var(--primary-color);

    span {
      background: var(--primary-color);
      color: #ffffff;
    }
  }
}

.layout {
  display: grid;
  grid-template-columns: minmax(0, 2fr) 1fr;
  gap: 1.5rem;
  align-items: start;
}

.main-card,
.side-panel {
  border: 1px solid var(--border-strong);
  border-radius: 24px;
  background: var(--surface-color);
  box-shadow: var(--shadow-xl);
  transition: transform 0.3s ease;
}

.main-card {
  position: relative;
  overflow: hidden;
  &:before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 3px;
    background: linear-gradient(90deg, var(--primary-color), var(--accent-color));
    z-index: 1;
  }
}

.side-panel {
  position: sticky;
  top: 1rem;
  padding: 1.2rem;

  h3 {
    margin-top: 0;
    font-size: 1rem;
  }

  li {
    margin-bottom: 0.65rem;
    color: var(--text-muted);
    line-height: 1.45;
  }
}

.panel {
  padding: clamp(1.25rem, 3vw, 2rem);
}

.panel-header {
  max-width: 760px;

  h2 {
    margin: 0.2rem 0 0.6rem;
    font-size: 1.2rem;
  }

  p {
    margin: 0;
    color: var(--text-muted);
    line-height: 1.6;
  }
}

.form-field {
  display: grid;
  max-width: 540px;
  gap: 0.5rem;
  margin: 1.25rem 0;

  span {
    font-weight: 800;
    font-size: 0.8rem;
  }

  input, select {
    width: 100%;
    padding: 0.9rem 1rem;
    border: 1px solid var(--border-strong);
    border-radius: 14px;
    outline: none;
    background: var(--surface-raised);
    color: var(--text-main);

    &:focus {
      border-color: var(--primary-color);
      box-shadow: 0 0 0 4px rgba(var(--primary-rgb), 0.2);
    }

    &::placeholder {
      color: var(--text-muted);
      opacity: 0.6;
    }
  }

  .input-with-action {
    display: flex;
    gap: 0.5rem;
    align-items: center;
  }
}

.voice-btn {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  flex: 0 0 auto;
  border: 1px solid var(--border-strong);
  border-radius: 14px;
  background: var(--surface-raised);
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(var(--primary-rgb), 0.1);
    border-color: var(--primary-color);
    color: var(--primary-color);
  }

  &.listening {
    color: #ffffff;
    background: #ef4444;
    border-color: #ef4444;
    animation: pulse 1.5s infinite;
  }
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(239, 68, 68, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0);
  }
}

.primary-btn,
.secondary-btn {
  border: 1px solid transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  padding: 0.9rem 1.15rem;
  font-weight: 850;
  cursor: pointer;
  transition:
    transform 0.18s ease,
    background 0.18s ease,
    box-shadow 0.18s ease,
    opacity 0.18s ease;

  &:hover:not(:disabled) {
    transform: translateY(-1px);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.45;
  }
}

.primary-btn {
  background: var(--primary-color);
  color: #ffffff;
  box-shadow: 0 4px 14px rgba(var(--primary-rgb), 0.4);

  &:hover:not(:disabled) {
    background: #2563eb;
    box-shadow: 0 6px 20px rgba(var(--primary-rgb), 0.5);
  }
}

.secondary-btn {
  background: var(--surface-raised);
  color: var(--text-main);
  border-color: var(--border-strong);

  &:hover:not(:disabled) {
    background: rgba(var(--primary-rgb), 0.1);
    border-color: var(--primary-color);
  }
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1.15rem;
}

.alert,
.hint-card,
.privacy-box,
.scope-card,
.restricted-section,
.audit-box,
.technical-box,
.otp-card {
  border-radius: 18px;
  padding: 1rem;
  margin: 1rem 0;
}

.alert {
  font-weight: 800;

  &.info {
    border: 1px solid rgba(var(--primary-rgb), 0.3);
    background: rgba(var(--primary-rgb), 0.1);
    color: #60a5fa;
  }

  &.success {
    border: 1px solid rgba(16, 185, 129, 0.3);
    background: rgba(16, 185, 129, 0.1);
    color: #34d399;
  }

  &.danger {
    border: 1px solid rgba(239, 68, 68, 0.3);
    background: rgba(239, 68, 68, 0.1);
    color: #f87171;
  }
}

.hint-card,
.technical-box,
.audit-box {
  border: 1px solid var(--border-strong);
  background: var(--surface-raised);

  p {
    margin-bottom: 0;
    color: var(--text-muted);
  }

  code {
    padding: 0.15rem 0.35rem;
    border-radius: 8px;
    background: rgba(var(--primary-rgb), 0.15);
    color: #93c5fd;
  }
}

.pet-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  margin: 1rem 0;
  border: 1px solid var(--border-strong);
  border-radius: 22px;
  background: var(--surface-raised);
  box-shadow: var(--shadow-sm);

  h2 {
    margin: 0;
  }

  p:not(.eyebrow) {
    margin: 0.25rem 0;
    color: var(--text-muted);
  }

  &.restricted {
    border-style: dashed;
    border-color: var(--border-color);
  }

  &.profile {
    background: linear-gradient(135deg, rgba(var(--primary-rgb), 0.08), var(--surface-raised));
    border-color: rgba(var(--primary-rgb), 0.3);
  }
}

.avatar {
  display: grid;
  flex: 0 0 auto;
  width: 58px;
  height: 58px;
  place-items: center;
  border-radius: 18px;
  background: rgba(var(--primary-rgb), 0.15);
  font-size: 1.5rem;

  &.large {
    width: 76px;
    height: 76px;
    font-size: 1.9rem;
  }
}

.privacy-box,
.scope-card {
  border: 1px solid rgba(245, 158, 11, 0.3);
  background: rgba(245, 158, 11, 0.08);

  h3 {
    margin-top: 0;
    color: #fbbf24;
  }
}

.otp-card {
  display: inline-flex;
  align-items: center;
  gap: 0.8rem;
  border: 1px dashed var(--border-strong);
  background: var(--surface-raised);

  span {
    color: var(--text-muted);
  }

  strong {
    font-size: 1rem;
    letter-spacing: 0.12em;
    color: var(--primary-color);
  }
}

.grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  margin: 1.25rem 0;
}

.info-card {
  min-height: 130px;
  padding: 1rem;
  border: 1px solid var(--border-strong);
  border-radius: 20px;
  background: var(--surface-raised);
  box-shadow: var(--shadow-sm);

  h3 {
    margin: 0 0 0.7rem;
  }

  p {
    margin: 0.3rem 0;
    color: var(--text-muted);
  }
}

.shared-section {
  margin-top: 1.4rem;

  h3 {
    margin: 0 0 0.75rem;
  }

  p {
    color: var(--text-muted);
    line-height: 1.6;
  }
}

.table {
  overflow: hidden;
  border: 1px solid var(--border-strong);
  border-radius: 18px;
  box-shadow: var(--shadow-sm);
}

.table-row {
  display: grid;
  grid-template-columns: 1.1fr 1fr 1fr 1fr;

  span {
    padding: 0.85rem 1rem;
    border-bottom: 1px solid var(--border-color);
    color: var(--text-muted);
  }

  &.header {
    background: var(--surface-raised);
    font-weight: 850;

    span {
      color: var(--text-main);
    }
  }

  &:last-child span {
    border-bottom: 0;
  }
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;

  span {
    padding: 0.5rem 0.75rem;
    border: 1px solid rgba(var(--primary-rgb), 0.3);
    border-radius: 999px;
    background: rgba(var(--primary-rgb), 0.1);
    color: #60a5fa;
    font-weight: 750;
  }
}

.restricted-section {
  border: 1px solid rgba(239, 68, 68, 0.3);
  background: rgba(239, 68, 68, 0.08);

  h3 {
    margin-top: 0;
    color: #f87171;
  }
}

.technical-box {
  pre {
    max-height: 260px;
    overflow: auto;
    margin: 0;
    white-space: pre-wrap;
    color: var(--text-muted);
  }
}

@media (max-width: 960px) {
  .page-shell {
    padding: 1rem;
  }

  .hero,
  .layout {
    grid-template-columns: 1fr;
  }

  .hero {
    flex-direction: column;
  }

  .tenant-card {
    width: 100%;
  }

  .side-panel {
    position: static;
  }

  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .flow-steps,
  .grid {
    grid-template-columns: 1fr;
  }

  .table-row {
    grid-template-columns: 1fr;

    span {
      border-bottom: 1px solid var(--border-color);
    }
  }

  .actions,
  .primary-btn,
  .secondary-btn {
    width: 100%;
  }
}

// Estilos adicionales para la tabla de mascotas
.table-filters {
  margin: 1.5rem 0;
  max-width: 480px;

  .form-field {
    margin: 0;
  }
}

.mascot-table {
  margin-top: 1rem;
  max-height: 250px;
  overflow-y: auto;
  border: 1px solid var(--border-strong);
  border-radius: 16px;
  background: var(--surface-color);
  position: relative;
  scrollbar-width: thin;
  scrollbar-color: var(--surface-raised) var(--surface-color);
  box-shadow: var(--shadow-lg);

  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-track {
    background: var(--surface-color);
  }
  &::-webkit-scrollbar-thumb {
    background: var(--surface-raised);
    border-radius: 10px;
  }

  .table-row {
    grid-template-columns: 1.2fr 1.4fr 1.4fr 1.4fr 1.1fr 1fr;
    transition: background-color 0.2s ease;
    border-bottom: 1px solid var(--border-color);

    span {
      padding: 0.85rem 0.75rem;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    &.header {
      position: sticky;
      top: 0;
      z-index: 10;
      background: var(--surface-raised);
      border-bottom: 2px solid var(--border-strong);
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    }

    &.selectable {
      cursor: pointer;
      &:hover {
        background-color: rgba(var(--primary-rgb), 0.05);
      }
    }

    &.selected {
      background-color: rgba(var(--primary-rgb), 0.1);
      border-left: 4px solid var(--primary-color);
    }
  }

  .actions-cell {
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .action-btn {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.4rem 0.8rem;
    border: 1px solid var(--border-color);
    border-radius: 8px;
    background: var(--surface-color);
    color: var(--text-muted);
    font-size: 0.65rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover:not(:disabled) {
      background: var(--surface-raised);
      border-color: var(--primary-color);
      color: var(--text-main);
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    &.ghost {
      border: none;
      background: transparent;
      color: var(--text-muted);
    }
  }

  .mascot-name {
    font-weight: 800;
    color: var(--primary-color);
  }

  code {
    background: rgba(var(--primary-rgb), 0.1);
    color: #93c5fd;
    padding: 0.2rem 0.4rem;
    border-radius: 6px;
    font-size: 0.7rem;
  }

  .empty-state {
    padding: 3rem;
    text-align: center;
    color: var(--text-muted);
    font-style: italic;
    border-top: 1px solid var(--border-color);
  }
}

.badge {
  padding: 0.3rem 0.6rem;
  border-radius: 999px;
  font-size: 0.6rem;
  font-weight: 800;
  text-transform: uppercase;

  &.origin {
    background: rgba(16, 185, 129, 0.15);
    color: #34d399;
  }

  &.affiliated {
    background: rgba(var(--primary-rgb), 0.15);
    color: #60a5fa;
  }
}

.full-width {
  width: 100%;
  margin-top: 1rem;
}

.pet-details-container {
  margin-top: 2rem;
  background: var(--surface-color);
  border: 1px solid var(--border-strong);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: var(--shadow-xl);

  .details-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.5rem;
    background: var(--surface-raised);
    border-bottom: 1px solid var(--border-strong);

    .pet-summary {
      display: flex;
      align-items: center;
      gap: 1rem;

      .avatar {
        font-size: 2rem;
        background: rgba(var(--primary-rgb), 0.1);
        padding: 0.5rem;
        border-radius: 12px;
        box-shadow: var(--shadow-sm);
      }

      h3 {
        margin: 0;
        font-size: 1rem;
        color: var(--text-main);
      }

      p {
        margin: 0;
        font-size: 0.7rem;
        color: var(--text-muted);
      }
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 1rem;
      color: var(--text-muted);
      cursor: pointer;
      padding: 0.5rem;
      transition: color 0.2s;

      &:hover {
        color: var(--text-main);
      }
    }
  }

  .sub-tabs {
    display: flex;
    gap: 1.5rem;
    padding: 0px;
    background: var(--surface-color);
    border-bottom: 1px solid var(--border-color);
    overflow-x: auto;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }

    button {
      padding: 1rem 0.5rem;
      background: none;
      border: none;
      border-bottom: 2px solid transparent;
      color: var(--text-muted);
      font-weight: 600;
      font-size: 0.7rem;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.2s;

      &:hover {
        color: var(--primary-color);
      }

      &.active {
        color: var(--primary-color);
        border-bottom-color: var(--primary-color);
      }
    }
  }

  .sub-tab-content {
    padding: 5px;
    margin-top: 10px;
    min-height: 200px;

    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 1.5rem;

      .info-item {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;

        span {
          font-size: 0.6rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-muted);
          font-weight: 700;
        }

        strong {
          color: var(--text-main);
          font-size: 1rem;
        }
      }
    }

    .doctor-notes {
      blockquote {
        margin: 0;
        padding-left: 1.5rem;
        border-left: 4px solid var(--border-strong);
        font-style: italic;
        color: var(--text-muted);
        line-height: 1.6;
      }
    }

    .empty-tab {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100%;
      color: var(--text-muted);
      font-style: italic;
      text-align: center;
      padding: 3rem 0;
    }
  }
}

.animate-in {
  animation: slideUp 0.4s cubic-bezier(0, 0, 0.2, 1);
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}


.diagnosticos-toolbar, .vacunas-toolbar, .info-toolbar  {
  display: flex;
  justify-content: space-evenly;
    justify-content: flex-start;
  gap: 12px; /* espacio entre botones */
  margin-top: 0;
  margin-bottom: 20px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 220px;
  color: #94a3b8;
  text-align: center;
}

.empty-state mat-icon {
  font-size: 48px;
  width: 48px;
  height: 48px;
  margin-bottom: 12px;
}

.empty-state p {
  margin: 0;
  font-size: 0.95rem;
}

.info-toolbar{
  margin-top: 0;
  margin-bottom: 20px;
}
```

---

## `src/app/pages/acceso-mascota/data/mascotas-afiliadas.mock.ts`

**Qué hace:** Array constante `MASCOTAS_AFILIADAS_MOCK` con 10+ mascotas de ejemplo. Cada entrada tiene: id, nombre, especie, raza, propietario, microchip, estado ('Origen' | 'Afiliada'), fechaAfiliacion y codigo_qr. Simula la respuesta de un endpoint de listado.

**Quién lo invoca:** Importado directamente como constante (no hay llamada a función).

**Quién lo usa:** `MascotasTabComponent` y `MascotasListComponent` para poblar la tabla.

```typescript
import { MascotaAfiliada } from '../../../core/models/access-flow.models';

export const MASCOTAS_AFILIADAS_MOCK: MascotaAfiliada[] = [
  {
    id: 'm_001',
    nombre: 'Max',
    especie: 'Canino',
    raza: 'Golden Retriever',
    propietario: 'Laura Gómez',
    microchip: 'MICRO-112233',
    estado: 'Origen',
    fechaAfiliacion: '12/01/2026',
    codigo_qr: 'QR-82226480',
  },
  {
    id: 'm_002',
    nombre: 'Mimi',
    especie: 'Felino',
    raza: 'Siamés',
    propietario: 'Carlos Ruiz',
    microchip: 'MICRO-445566',
    estado: 'Afiliada',
    fechaAfiliacion: '05/03/2026',
    codigo_qr: 'QR-47546354',
  },
  {
    id: 'm_003',
    nombre: 'Toby',
    especie: 'Canino',
    raza: 'Beagle',
    propietario: 'Elena Sánchez',
    microchip: 'MICRO-990011',
    estado: 'Origen',
    fechaAfiliacion: '20/04/2026',
    codigo_qr: 'QR-68987862',
  },
  {
    id: 'm_004',
    nombre: 'Luna',
    especie: 'Felino',
    raza: 'Persa',
    propietario: 'Ana Morales',
    microchip: 'MICRO-100004',
    estado: 'Afiliada',
    fechaAfiliacion: '10/01/2026',
    codigo_qr: 'QR-78058211',
  },
  {
    id: 'm_005',
    nombre: 'Rocky',
    especie: 'Canino',
    raza: 'Pastor Alemán',
    propietario: 'José Pérez',
    microchip: 'MICRO-100005',
    estado: 'Origen',
    fechaAfiliacion: '15/01/2026',
    codigo_qr: 'QR-81944264',
  },
  {
    id: 'm_006',
    nombre: 'Nala',
    especie: 'Felino',
    raza: 'Maine Coon',
    propietario: 'María Castillo',
    microchip: 'MICRO-100006',
    estado: 'Afiliada',
    fechaAfiliacion: '18/01/2026',
    codigo_qr: 'QR-86888401',
  },
  {
    id: 'm_007',
    nombre: 'Simba',
    especie: 'Canino',
    raza: 'Labrador',
    propietario: 'Pedro Díaz',
    microchip: 'MICRO-100007',
    estado: 'Origen',
    fechaAfiliacion: '22/01/2026',
    codigo_qr: 'QR-40405698',
  },
  {
    id: 'm_008',
    nombre: 'Coco',
    especie: 'Canino',
    raza: 'Poodle',
    propietario: 'Sofía Herrera',
    microchip: 'MICRO-100008',
    estado: 'Afiliada',
    fechaAfiliacion: '25/01/2026',
    codigo_qr: 'QR-26830935',
  },
  {
    id: 'm_009',
    nombre: 'Bella',
    especie: 'Felino',
    raza: 'Angora',
    propietario: 'Ricardo Vega',
    microchip: 'MICRO-100009',
    estado: 'Origen',
    fechaAfiliacion: '30/01/2026',
    codigo_qr: 'QR-89451251',
  },
  {
    id: 'm_010',
    nombre: 'Thor',
    especie: 'Canino',
    raza: 'Rottweiler',
    propietario: 'Andrea Flores',
    microchip: 'MICRO-100010',
    estado: 'Afiliada',
    fechaAfiliacion: '02/02/2026',
    codigo_qr: 'QR-91994119',
  },
  {
    id: 'm_011',
    nombre: 'Kiara',
    especie: 'Felino',
    raza: 'Siamés',
    propietario: 'Miguel Ortega',
    microchip: 'MICRO-100011',
    estado: 'Origen',
    fechaAfiliacion: '05/02/2026',
    codigo_qr: 'QR-30355046',
  },
  {
    id: 'm_012',
    nombre: 'Bruno',
    especie: 'Canino',
    raza: 'Bulldog',
    propietario: 'Paola Ríos',
    microchip: 'MICRO-100012',
    estado: 'Afiliada',
    fechaAfiliacion: '08/02/2026',
    codigo_qr: 'QR-11258614',
  },
  {
    id: 'm_013',
    nombre: 'Milo',
    especie: 'Felino',
    raza: 'Persa',
    propietario: 'Luis Navarro',
    microchip: 'MICRO-100013',
    estado: 'Origen',
    fechaAfiliacion: '12/02/2026',
    codigo_qr: 'QR-14746294',
  },
  {
    id: 'm_014',
    nombre: 'Daisy',
    especie: 'Canino',
    raza: 'Cocker Spaniel',
    propietario: 'Daniela Cruz',
    microchip: 'MICRO-100014',
    estado: 'Afiliada',
    fechaAfiliacion: '15/02/2026',
    codigo_qr: 'QR-16817303',
  },
  {
    id: 'm_015',
    nombre: 'Zeus',
    especie: 'Canino',
    raza: 'Doberman',
    propietario: 'Fernando Gómez',
    microchip: 'MICRO-100015',
    estado: 'Origen',
    fechaAfiliacion: '18/02/2026',
    codigo_qr: 'QR-71263656',
  },
  {
    id: 'm_016',
    nombre: 'Lola',
    especie: 'Felino',
    raza: 'Bengalí',
    propietario: 'Patricia Silva',
    microchip: 'MICRO-100016',
    estado: 'Afiliada',
    fechaAfiliacion: '20/02/2026',
    codigo_qr: 'QR-12711950',
  },
  {
    id: 'm_017',
    nombre: 'Bobby',
    especie: 'Canino',
    raza: 'Shih Tzu',
    propietario: 'Jorge Torres',
    microchip: 'MICRO-100017',
    estado: 'Origen',
    fechaAfiliacion: '25/02/2026',
    codigo_qr: 'QR-39154478',
  },
  {
    id: 'm_018',
    nombre: 'Maya',
    especie: 'Felino',
    raza: 'Azul Ruso',
    propietario: 'Natalia Mendoza',
    microchip: 'MICRO-100018',
    estado: 'Afiliada',
    fechaAfiliacion: '28/02/2026',
    codigo_qr: 'QR-75719668',
  },
  {
    id: 'm_019',
    nombre: 'Rex',
    especie: 'Canino',
    raza: 'Pitbull',
    propietario: 'Gabriel León',
    microchip: 'MICRO-100019',
    estado: 'Origen',
    fechaAfiliacion: '03/03/2026',
    codigo_qr: 'QR-70093570',
  },
  {
    id: 'm_020',
    nombre: 'Canela',
    especie: 'Canino',
    raza: 'Chihuahua',
    propietario: 'Verónica Campos',
    microchip: 'MICRO-100020',
    estado: 'Afiliada',
    fechaAfiliacion: '06/03/2026',
    codigo_qr: 'QR-78898391',
  },
  {
    id: 'm_021',
    nombre: 'Oliver',
    especie: 'Felino',
    raza: 'Persa',
    propietario: 'Marco López',
    microchip: 'MICRO-100021',
    estado: 'Origen',
    fechaAfiliacion: '09/03/2026',
    codigo_qr: 'QR-49503889',
  },
  {
    id: 'm_022',
    nombre: 'Kira',
    especie: 'Canino',
    raza: 'Husky',
    propietario: 'Yadira Pineda',
    microchip: 'MICRO-100022',
    estado: 'Afiliada',
    fechaAfiliacion: '12/03/2026',
    codigo_qr: 'QR-55369607',
  },
  {
    id: 'm_023',
    nombre: 'Tom',
    especie: 'Felino',
    raza: 'Mestizo',
    propietario: 'Eduardo Castro',
    microchip: 'MICRO-100023',
    estado: 'Origen',
    fechaAfiliacion: '15/03/2026',
    codigo_qr: 'QR-84886859',
  },
  {
    id: 'm_024',
    nombre: 'Lucky',
    especie: 'Canino',
    raza: 'Border Collie',
    propietario: 'Claudia Reyes',
    microchip: 'MICRO-100024',
    estado: 'Afiliada',
    fechaAfiliacion: '18/03/2026',
    codigo_qr: 'QR-50582722',
  },
  {
    id: 'm_025',
    nombre: 'Pelusa',
    especie: 'Felino',
    raza: 'Angora',
    propietario: 'Mario Batista',
    microchip: 'MICRO-100025',
    estado: 'Origen',
    fechaAfiliacion: '22/03/2026',
    codigo_qr: 'QR-71437696',
  },
  {
    id: 'm_026',
    nombre: 'Oso',
    especie: 'Canino',
    raza: 'San Bernardo',
    propietario: 'Carmen Salas',
    microchip: 'MICRO-100026',
    estado: 'Afiliada',
    fechaAfiliacion: '25/03/2026',
    codigo_qr: 'QR-39759950',
  },
  {
    id: 'm_027',
    nombre: 'Michi',
    especie: 'Felino',
    raza: 'Siamés',
    propietario: 'Juan Fuentes',
    microchip: 'MICRO-100027',
    estado: 'Origen',
    fechaAfiliacion: '28/03/2026',
    codigo_qr: 'QR-86708383',
  },
  {
    id: 'm_028',
    nombre: 'Balto',
    especie: 'Canino',
    raza: 'Husky',
    propietario: 'Karen Jiménez',
    microchip: 'MICRO-100028',
    estado: 'Afiliada',
    fechaAfiliacion: '01/04/2026',
    codigo_qr: 'QR-81297793',
  },
  {
    id: 'm_029',
    nombre: 'Nina',
    especie: 'Canino',
    raza: 'Pug',
    propietario: 'Roberto Acosta',
    microchip: 'MICRO-100029',
    estado: 'Origen',
    fechaAfiliacion: '04/04/2026',
    codigo_qr: 'QR-14323003',
  },
  {
    id: 'm_030',
    nombre: 'Salem',
    especie: 'Felino',
    raza: 'Bombay',
    propietario: 'Liliana Núñez',
    microchip: 'MICRO-100030',
    estado: 'Afiliada',
    fechaAfiliacion: '08/04/2026',
    codigo_qr: 'QR-77353009',
  },
  {
    id: 'm_031',
    nombre: 'Firulais',
    especie: 'Canino',
    raza: 'Mestizo',
    propietario: 'Ángel Rodríguez',
    microchip: 'MICRO-100031',
    estado: 'Origen',
    fechaAfiliacion: '10/04/2026',
    codigo_qr: 'QR-28675680',
  },
  {
    id: 'm_032',
    nombre: 'Mora',
    especie: 'Felino',
    raza: 'Persa',
    propietario: 'Beatriz Moreno',
    microchip: 'MICRO-100032',
    estado: 'Afiliada',
    fechaAfiliacion: '13/04/2026',
    codigo_qr: 'QR-53636844',
  },
  {
    id: 'm_033',
    nombre: 'Copito',
    especie: 'Canino',
    raza: 'Samoyedo',
    propietario: 'Raúl Serrano',
    microchip: 'MICRO-100033',
    estado: 'Origen',
    fechaAfiliacion: '17/04/2026',
    codigo_qr: 'QR-33172465',
  },
  {
    id: 'm_034',
    nombre: 'Minnie',
    especie: 'Felino',
    raza: 'Maine Coon',
    propietario: 'Diana Herrera',
    microchip: 'MICRO-100034',
    estado: 'Afiliada',
    fechaAfiliacion: '20/04/2026',
    codigo_qr: 'QR-64661454',
  },
  {
    id: 'm_035',
    nombre: 'Jack',
    especie: 'Canino',
    raza: 'Jack Russell',
    propietario: 'Ernesto Díaz',
    microchip: 'MICRO-100035',
    estado: 'Origen',
    fechaAfiliacion: '23/04/2026',
    codigo_qr: 'QR-49382496',
  },
  {
    id: 'm_036',
    nombre: 'Lili',
    especie: 'Felino',
    raza: 'Bengalí',
    propietario: 'Gloria Molina',
    microchip: 'MICRO-100036',
    estado: 'Afiliada',
    fechaAfiliacion: '26/04/2026',
    codigo_qr: 'QR-12267650',
  },
  {
    id: 'm_037',
    nombre: 'Benji',
    especie: 'Canino',
    raza: 'Beagle',
    propietario: 'Héctor Ramos',
    microchip: 'MICRO-100037',
    estado: 'Origen',
    fechaAfiliacion: '29/04/2026',
    codigo_qr: 'QR-92948499',
  },
  {
    id: 'm_038',
    nombre: 'Luna',
    especie: 'Felino',
    raza: 'Azul Ruso',
    propietario: 'Guzman Blanco',
    microchip: 'MICRO-100038',
    estado: 'Afiliada',
    fechaAfiliacion: '03/05/2026',
    codigo_qr: 'QR-37151690',
  },
  {
    id: 'm_039',
    nombre: 'Apolo',
    especie: 'Canino',
    raza: 'Labrador',
    propietario: 'Oscar Mejía',
    microchip: 'MICRO-100039',
    estado: 'Origen',
    fechaAfiliacion: '06/05/2026',
    codigo_qr: 'QR-18860170',
  },
  {
    id: 'm_040',
    nombre: 'Cleo',
    especie: 'Felino',
    raza: 'Sphynx',
    propietario: 'Marta Rojas',
    microchip: 'MICRO-100040',
    estado: 'Afiliada',
    fechaAfiliacion: '09/05/2026',
    codigo_qr: 'QR-69194448',
  },
  {
    id: 'm_041',
    nombre: 'Zeus',
    especie: 'Canino',
    raza: 'Pastor Belga',
    propietario: 'Iván Delgado',
    microchip: 'MICRO-100041',
    estado: 'Origen',
    fechaAfiliacion: '12/05/2026',
    codigo_qr: 'QR-29369702',
  },
  {
    id: 'm_042',
    nombre: 'Mia',
    especie: 'Felino',
    raza: 'Persa',
    propietario: 'Guzman Blanco',
    microchip: 'MICRO-100042',
    estado: 'Afiliada',
    fechaAfiliacion: '15/05/2026',
    codigo_qr: 'QR-55867404',
  },
  {
    id: 'm_043',
    nombre: 'Rocco',
    especie: 'Canino',
    raza: 'Boxer',
    propietario: 'Cristian Vega',
    microchip: 'MICRO-100043',
    estado: 'Origen',
    fechaAfiliacion: '18/05/2026',
    codigo_qr: 'QR-84855467',
  },
  {
    id: 'm_044',
    nombre: 'Chispa',
    especie: 'Felino',
    raza: 'Mestizo',
    propietario: 'Teresa Muñoz',
    microchip: 'MICRO-100044',
    estado: 'Afiliada',
    fechaAfiliacion: '21/05/2026',
    codigo_qr: 'QR-94084033',
  },
  {
    id: 'm_045',
    nombre: 'Bolt',
    especie: 'Canino',
    raza: 'Dálmata',
    propietario: 'Rubén Castillo',
    microchip: 'MICRO-100045',
    estado: 'Origen',
    fechaAfiliacion: '24/05/2026',
    codigo_qr: 'QR-90726198',
  },
  {
    id: 'm_046',
    nombre: 'Nube',
    especie: 'Felino',
    raza: 'Angora',
    propietario: 'Guzman Blanco',
    microchip: 'MICRO-100046',
    estado: 'Afiliada',
    fechaAfiliacion: '27/05/2026',
    codigo_qr: 'QR-91159118',
  },
  {
    id: 'm_047',
    nombre: 'Tyson',
    especie: 'Canino',
    raza: 'Pitbull',
    propietario: 'Julio Paredes',
    microchip: 'MICRO-100047',
    estado: 'Origen',
    fechaAfiliacion: '30/05/2026',
    codigo_qr: 'QR-38135314',
  },
  {
    id: 'm_048',
    nombre: 'Lola',
    especie: 'Felino',
    raza: 'Siamés',
    propietario: 'Monica Cabrera',
    microchip: 'MICRO-100048',
    estado: 'Afiliada',
    fechaAfiliacion: '02/06/2026',
    codigo_qr: 'QR-19024275',
  },
  {
    id: 'm_049',
    nombre: 'Rocky',
    especie: 'Canino',
    raza: 'Bulldog Francés',
    propietario: 'Guzman Blanco',
    microchip: 'MICRO-100049',
    estado: 'Origen',
    fechaAfiliacion: '05/06/2026',
    codigo_qr: 'QR-48980872',
  },
  {
    id: 'm_050',
    nombre: 'Milo',
    especie: 'Felino',
    raza: 'Bengalí',
    propietario: 'Gabriela Torres',
    microchip: 'MICRO-100050',
    estado: 'Afiliada',
    fechaAfiliacion: '08/06/2026',
    codigo_qr: 'QR-42358353',
  }
];

```

---

## `src/app/pages/acceso-mascota/services/speech-recognition.service.ts`

**Qué hace:** Servicio que encapsula la Web Speech API del navegador. Expone `estaEscuchando` (signal booleano) e `iniciarReconocimiento()` (Promise<string>). Configura el idioma en `es-ES`. Retorna error si el navegador no soporta la API.

**Quién lo invoca:** Angular lo instancia (`providedIn: 'root'`) al primer inject.

**Quién lo usa:** `MascotasListComponent` (búsqueda por voz en la tabla) y `AfiliacionOtpComponent` (búsqueda por voz en el flujo OTP).

```typescript
import { Injectable, signal } from '@angular/core';

type WindowWithSpeechRecognition = Window & {
  SpeechRecognition?: new () => any;
  webkitSpeechRecognition?: new () => any;
};

@Injectable({ providedIn: 'root' })
export class SpeechRecognitionService {
  readonly estaEscuchando = signal(false);

  iniciarReconocimiento(): Promise<string> {
    return new Promise((resolve, reject) => {
      const browserWindow = window as WindowWithSpeechRecognition;
      const Recognition =
        browserWindow.SpeechRecognition ?? browserWindow.webkitSpeechRecognition;

      if (!Recognition) {
        reject('La búsqueda por voz no es compatible con este navegador.');
        return;
      }

      const recognition = new Recognition();
      recognition.lang = 'es-ES';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        this.estaEscuchando.set(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        this.estaEscuchando.set(false);
        resolve(transcript);
      };

      recognition.onerror = () => {
        this.estaEscuchando.set(false);
        reject('Ocurrió un error al escuchar la búsqueda por voz.');
      };

      recognition.onend = () => {
        this.estaEscuchando.set(false);
      };

      recognition.start();
    });
  }
}

```

---

## `src/app/pages/acceso-mascota/components/mascotas-tab/mascotas-tab.component.ts`

**Qué hace:** Orquestador del tab 'Mascotas'. Gestiona: `mascotaSeleccionada` (signal con la primera mascota seleccionada por defecto), `mostrarRegistro` (toggle del botón de nueva mascota) y `totalMascotas`. Coordina la comunicación entre la lista y el detalle.

**Quién lo invoca:** `AccesoMascotaComponent` cuando `tabActual() === 'mascotas'`.

**Quién lo usa:** `MascotasListComponent` (lista) y `MascotaDetailComponent` (panel de detalle).

```typescript
import { Component, signal } from '@angular/core';
import { MascotaAfiliada } from '../../../../core/models/access-flow.models';
import { MASCOTAS_AFILIADAS_MOCK } from '../../data/mascotas-afiliadas.mock';
import { MascotaDetailComponent } from '../mascota-detail/mascota-detail.component';
import { MascotasListComponent } from '../mascotas-list/mascotas-list.component';

@Component({
  selector: 'app-mascotas-tab',
  standalone: true,
  imports: [MascotasListComponent, MascotaDetailComponent],
  templateUrl: './mascotas-tab.component.html',
  styleUrl: './mascotas-tab.component.scss',
})
export class MascotasTabComponent {
  readonly totalMascotas = MASCOTAS_AFILIADAS_MOCK.length;
  readonly mascotaSeleccionada = signal<MascotaAfiliada | null>(MASCOTAS_AFILIADAS_MOCK[0] || null);
  readonly mostrarRegistro = signal(false);

  seleccionarMascota(mascota: MascotaAfiliada): void {
    this.mascotaSeleccionada.set(mascota);
  }

  cerrarDetalle(): void {
    this.mascotaSeleccionada.set(null);
  }

  registrarNuevaMascota(): void {
    this.mostrarRegistro.update((v) => !v);
  }

  gestionarPropietario(mascota: MascotaAfiliada): void {
    if (mascota.estado !== 'Origen') return;

    alert(`Abriendo editor de propietario para: ${mascota.propietario}`);
  }
}

```

---

## `src/app/pages/acceso-mascota/components/mascotas-tab/mascotas-tab.component.html`

**Qué hace:** Layout de dos columnas: columna principal con `<app-mascotas-list>` y `<app-mascota-detail>` (condicional), y sidebar con resumen de afiliación y botón 'Registrar Nueva Mascota'.

**Quién lo invoca:** `MascotasTabComponent` lo usa como template.

**Quién lo usa:** Instancia `MascotasListComponent` y `MascotaDetailComponent`.

```html
<header class="hero">
  <div>
    <p class="eyebrow">VetRed · Gestión de pacientes</p>
  </div>
</header>

<main class="layout">
  <section class="main-card">
    
    <app-mascotas-list
      [mascotaActualId]="mascotaSeleccionada()?.id ?? null"
      (mascotaSeleccionada)="seleccionarMascota($event)"
      (gestionarPropietarioSolicitado)="gestionarPropietario($event)"
    />

    @if (mascotaSeleccionada(); as pet) {
      <app-mascota-detail [mascota]="pet" (cerrar)="cerrarDetalle()" />
    }
  </section>

  <aside class="side-panel">
    <h3>Resumen de Afiliación</h3>
    <p>Total mascotas: <strong>{{ totalMascotas }}</strong></p>
    <ul>
      <li><strong>Origen:</strong> Mascotas registradas inicialmente en esta clínica.</li>
      <li><strong>Afiliada:</strong> Mascotas de la red con acceso autorizado por el propietario.</li>
    </ul>
    <button class="primary-btn full-width" type="button" (click)="registrarNuevaMascota()">
      Registrar Nueva Mascota
    </button>

    @if (mostrarRegistro()) {
      <button class="secondary-btn full-width" type="button" style="margin-top: 1rem;">
        Buscar Propietario
      </button>
    }
  </aside>
</main>

```

---

## `src/app/pages/acceso-mascota/components/mascotas-tab/mascotas-tab.component.scss`

**Qué hace:** Estilos específicos del tab de mascotas. Principalmente importa `acceso-mascota.shared.scss` y agrega ajustes menores al layout.

**Quién lo invoca:** Angular lo encapsula en `MascotasTabComponent`.

**Quién lo usa:** Solo aplica al template de este componente.

```scss
@use '../../acceso-mascota.shared';

:host {
  display: block;
  width: 100%;
}

.mascot-table {
  box-shadow: var(--shadow-md);
  border-color: var(--border-color);
  
  .table-row.selected {
    background-color: rgba(var(--primary-rgb), 0.05);
    border-left: 4px solid var(--primary-color);
  }
}

.pet-details-container {
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--border-color);
}

```

---

## `src/app/pages/acceso-mascota/components/mascotas-list/mascotas-list.component.ts`

**Qué hace:** Tabla filtrable de mascotas. Inputs: `mascotaActualId` (para marcar la fila activa). Outputs: `mascotaSeleccionada` y `gestionarPropietarioSolicitado`. Lógica: filtro reactivo con `computed()` sobre 6 campos, integración con `SpeechRecognitionService` para búsqueda por voz.

**Quién lo invoca:** `MascotasTabComponent` via `<app-mascotas-list>`.

**Quién lo usa:** `SpeechRecognitionService`, `MASCOTAS_AFILIADAS_MOCK` y el modelo `MascotaAfiliada`.

```typescript
import { Component, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MascotaAfiliada } from '../../../../core/models/access-flow.models';
import { MASCOTAS_AFILIADAS_MOCK } from '../../data/mascotas-afiliadas.mock';
import { SpeechRecognitionService } from '../../services/speech-recognition.service';

@Component({
  selector: 'app-mascotas-list',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './mascotas-list.component.html',
  styleUrl: './mascotas-list.component.scss',
})
export class MascotasListComponent {
  readonly mascotaActualId = input<string | null>(null);
  readonly mascotaSeleccionada = output<MascotaAfiliada>();
  readonly gestionarPropietarioSolicitado = output<MascotaAfiliada>();

  readonly filtroMascotas = signal('');
  readonly mascotasAfiliadas = signal<MascotaAfiliada[]>(MASCOTAS_AFILIADAS_MOCK);

  private readonly speechRecognitionService = inject(SpeechRecognitionService);

  readonly estaEscuchando = this.speechRecognitionService.estaEscuchando;

  readonly mascotasFiltradas = computed(() => {
    const filtro = this.filtroMascotas().toLowerCase().trim();
    const lista = this.mascotasAfiliadas();

    if (!filtro) return lista;

    return lista.filter(
      (mascota) =>
        mascota.nombre.toLowerCase().includes(filtro) ||
        mascota.propietario.toLowerCase().includes(filtro) ||
        mascota.microchip.toLowerCase().includes(filtro) ||
        mascota.especie.toLowerCase().includes(filtro) ||
        mascota.raza.toLowerCase().includes(filtro) ||
        mascota.estado.toLowerCase().includes(filtro)
    );
  });


  async activarBusquedaVoz(): Promise<void> {
    try {
      const transcript = await this.speechRecognitionService.iniciarReconocimiento();
      this.filtroMascotas.set(transcript);
    } catch (error) {
      console.error(error);
    }
  }

  seleccionarMascota(mascota: MascotaAfiliada): void {
    this.mascotaSeleccionada.emit(mascota);
  }

  gestionarPropietario(mascota: MascotaAfiliada): void {
    if (mascota.estado !== 'Origen') return;

    this.gestionarPropietarioSolicitado.emit(mascota);
  }
}

```

---

## `src/app/pages/acceso-mascota/components/mascotas-list/mascotas-list.component.html`

**Qué hace:** Template de la tabla. Incluye: input de filtro con botón de micrófono 🎤, cabecera de tabla (Nombre, Especie/Raza, Propietario, Microchip, Estado, Acciones), filas con `@for`, badges de estado ('Origen'/'Afiliada'), botón 'Editar' para mascotas Origen y '🔒 Bloqueado' para Afiliadas, y estado vacío.

**Quién lo invoca:** `MascotasListComponent` lo usa como template.

**Quién lo usa:** Emite eventos hacia `MascotasTabComponent`.

```html
<div class="panel">
  <div class="table-filters">
    <label class="form-field">
      <span>Filtrar mascotas</span>
      <div class="input-with-action">
        <input
          type="text"
          [ngModel]="filtroMascotas()"
          (ngModelChange)="filtroMascotas.set($event)"
          placeholder="Nombre, propietario o microchip..."
        />
        <button
          class="voice-btn"
          [class.listening]="estaEscuchando()"
          type="button"
          title="Búsqueda por sonido"
          (click)="activarBusquedaVoz()"
        >
          🎤
        </button>
      </div>
    </label>
  </div>

  <div class="table mascot-table">
    <div class="table-row header">
      <span>Nombre</span>
      <span>Especie/Raza</span>
      <span>Propietario</span>
      <span>Microchip</span>
      <span>Estado</span>
      <span class="actions-cell">Acciones</span>
    </div>

    @for (mascota of mascotasFiltradas(); track mascota.id) {
      <div
        class="table-row selectable"
        [class.selected]="mascotaActualId() === mascota.id"
        (click)="seleccionarMascota(mascota)"
      >
        <span class="mascot-name">{{ mascota.nombre }}</span>
        <span>{{ mascota.especie }} <small>({{ mascota.raza }})</small></span>
        <span>{{ mascota.propietario }}</span>
        <span><code>{{ mascota.microchip }}</code></span>
        <span>
          <span
            class="badge"
            [class.origin]="mascota.estado === 'Origen'"
            [class.affiliated]="mascota.estado === 'Afiliada'"
          >
            {{ mascota.estado }}
          </span>
        </span>
        <span class="actions-cell">
          @if (mascota.estado === 'Origen') {
            <button
              class="action-btn"
              type="button"
              title="Editar información del propietario"
              (click)="$event.stopPropagation(); gestionarPropietario(mascota)"
            >
              👤 Editar
            </button>
          } @else {
            <button class="action-btn ghost" type="button" disabled title="No permitido para registros externos">
              🔒 Bloqueado
            </button>
          }
        </span>
      </div>
    }

    @if (mascotasFiltradas().length === 0) {
      <div class="empty-state">
        <p>No se encontraron mascotas que coincidan con el filtro.</p>
      </div>
    }
  </div>
</div>

```

---

## `src/app/pages/acceso-mascota/components/mascotas-list/mascotas-list.component.scss`

**Qué hace:** Estilos de la tabla: `.panel`, `.table-filters`, `.mascot-table`, `.table-row`, `.badge`, `.voice-btn` (con estado `.listening`), `.action-btn` y `.empty-state`.

**Quién lo invoca:** Angular lo encapsula en `MascotasListComponent`.

**Quién lo usa:** Solo aplica al template de este componente.

```scss
@use '../../acceso-mascota.shared';

```

---

## `src/app/pages/acceso-mascota/components/mascota-detail/mascota-detail.component.ts`

**Qué hace:** Panel de detalle de una mascota seleccionada. Input requerido: `mascota: MascotaAfiliada`. Output: `cerrar`. Maneja el sub-tab activo (`TabDetalle`: datos | vacunas | diagnósticos | notas | alergias | citas) y la búsqueda de propietario por correo (simulada).

**Quién lo invoca:** `MascotasTabComponent` cuando hay una `mascotaSeleccionada()`.

**Quién lo usa:** Solo consume el modelo `MascotaAfiliada`; no inyecta servicios (la búsqueda de propietario está pendiente de conectar al servicio real).

```typescript
import { Component, input, output, signal,computed } from '@angular/core';
import { MascotaAfiliada } from '../../../../core/models/access-flow.models';
import { FormsModule } from '@angular/forms';

type TabDetalle = 'propietario' | 'datos' | 'vacunas' | 'diagnosticos' | 'notas' | 'alergias' | 'citas';

@Component({
  selector: 'app-mascota-detail',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './mascota-detail.component.html',
  styleUrl: './mascota-detail.component.scss',
})
export class MascotaDetailComponent {
  readonly mascota = input.required<MascotaAfiliada>();
  readonly cerrar = output<void>();

  correoPropietario = signal('');
  mensajePropietario = signal('');  
  readonly tabDetalle = signal<TabDetalle>('datos');

  puedeBuscarPropietario = computed(() => {
    const correo = this.correoPropietario().trim();
  
    return correo.length > 0 && correo.includes('@');
  });

  buscarPropietario(): void {
    const correo = this.correoPropietario().trim();

    if (!correo) {
      this.mensajePropietario.set('Ingrese el correo del propietario.');
      return;
    }

    if (!correo.includes('@')) {
      this.mensajePropietario.set('Ingrese un correo válido.');
      return;
    }

    this.mensajePropietario.set(`Buscando propietario con correo: ${correo}`);

    // Aquí luego conectas tu servicio real.
    // Por ahora queda simulado.
  }

  limpiarBusquedaPropietario(): void {
    this.correoPropietario.set('');
    this.mensajePropietario.set('');
  }

  cerrarDetalle(): void {
    this.cerrar.emit();
  }

  
}

```

---

## `src/app/pages/acceso-mascota/components/mascota-detail/mascota-detail.component.html`

**Qué hace:** Panel con header (avatar + nombre + microchip + botón cerrar), navegación de sub-tabs y contenido condicional por tab. El tab 'Datos' muestra info de mascota y propietario, más un input para buscar propietario alternativo (solo si estado === 'Origen'). Los tabs Vacunas y Diagnósticos tienen toolbar con botones Agregar/Salvar (sin implementar). Notas, Alergias y Citas muestran datos estáticos o estados vacíos.

**Quién lo invoca:** `MascotaDetailComponent` lo usa como template.

**Quién lo usa:** Emite el output `cerrar` hacia `MascotasTabComponent`.

```html
@let pet = mascota();

<article class="pet-details-container animate-in">
  <div class="details-header">
    <div class="pet-summary">
      <span class="avatar">🐶</span>
      <div>
        <h3>Detalles de {{ pet.nombre }}</h3>
        <p>{{ pet.especie }} · {{ pet.raza }} · Microchip: {{ pet.microchip }}</p>
      </div>
    </div>

    <button class="close-btn" type="button" (click)="cerrar.emit()">✕</button>
  </div>

  <nav class="sub-tabs">
    <button type="button" [class.active]="tabDetalle() === 'datos'" (click)="tabDetalle.set('datos')">Datos Mascota</button>
    <button type="button" [class.active]="tabDetalle() === 'vacunas'" (click)="tabDetalle.set('vacunas')">Vacunas</button>
    <button type="button" [class.active]="tabDetalle() === 'diagnosticos'" (click)="tabDetalle.set('diagnosticos')">Diagnósticos</button>
    <button type="button" [class.active]="tabDetalle() === 'notas'" (click)="tabDetalle.set('notas')">Notas</button>
    <button type="button" [class.active]="tabDetalle() === 'alergias'" (click)="tabDetalle.set('alergias')">Alergias</button>
    <button type="button" [class.active]="tabDetalle() === 'citas'" (click)="tabDetalle.set('citas')">Citas</button>
  </nav>

  <div class="sub-tab-content">
    @if (tabDetalle() === 'datos') {
      <div class="details-section">
        <h4>Información de la Mascota</h4>
        <div class="info-grid">
          <div class="info-item"><span>Nombre</span><strong>{{ pet.nombre }}</strong></div>
          <div class="info-item"><span>Especie</span><strong>{{ pet.especie }}</strong></div>
          <div class="info-item"><span>Raza</span><strong>{{ pet.raza }}</strong></div>
          <div class="info-item"><span>Microchip</span><strong>{{ pet.microchip }}</strong></div>
          <div class="info-item"><span>Estado</span><strong>{{ pet.estado }}</strong></div>
          <div class="info-item"><span>Fecha Afiliación</span><strong>{{ pet.fechaAfiliacion }}</strong></div>
        </div>
      </div>

      <div class="details-section">
        <h4>Información del Propietario</h4>
        <div class="info-grid">
          <div class="info-item"><span>Propietario</span><strong>{{ pet.propietario }}</strong></div>
          <div class="info-item"><span>Correo</span><strong>{{ pet.propietario.toLowerCase().replace(' ', '.') }}&#64;email.com</strong></div>
          <div class="info-item"><span>Teléfono</span><strong>+57 321 000 0000</strong></div>
        </div>
      </div>

      @if (pet.estado === 'Origen') {
        <div class="buscar-propietario secondary-action">
          <p class="small-text">¿Desea buscar otro propietario para vinculación?</p>
          <div class="input-with-action">
            <input
              type="email"
              [ngModel]="correoPropietario()"
              (ngModelChange)="correoPropietario.set($event)"
              placeholder="propietario@email.com"
              (keyup.enter)="buscarPropietario()"
            />
            <button
              type="button"
              class="secondary-btn"
              [disabled]="!puedeBuscarPropietario()"
              (click)="buscarPropietario()"
            >
              Buscar
            </button>
          </div>
        </div>
      }
    }

    @if (tabDetalle() === 'vacunas') {
      <div class="vacunas-toolbar">
        <button class="primary-btn" type="button">Agregar</button>
        <button class="primary-btn" type="button">Salvar</button>
      </div>

      <div class="empty-tab">
        <p>No hay vacunas registradas recientemente para esta mascota.</p>
      </div>
    }

    @if (tabDetalle() === 'diagnosticos') {
      <div class="diagnosticos-toolbar">
        <button class="primary-btn" type="button">Agregar</button>
        <button class="primary-btn" type="button">Salvar</button>
      </div>

      <div class="empty-tab">
        <p>No hay diagnósticos previos registrados.</p>
      </div>
    }

    @if (tabDetalle() === 'notas') {
      <div class="doctor-notes">
        <blockquote>
          "Paciente con buen estado general. Se recomienda control anual de vacunas."
        </blockquote>
      </div>
    }

    @if (tabDetalle() === 'alergias') {
      <div class="chips">
        <span>Ninguna conocida</span>
      </div>
    }

    @if (tabDetalle() === 'citas') {
      <div class="empty-tab">
        <p>No hay citas programadas próximamente.</p>
      </div>
    }
  </div>
</article>

```

---

## `src/app/pages/acceso-mascota/components/mascota-detail/mascota-detail.component.scss`

**Qué hace:** Estilos del panel de detalle: `.pet-details-container`, `.details-header`, `.sub-tabs`, `.sub-tab-content`, `.info-grid`, `.info-item`, `.vacunas-toolbar`, `.chips`, `.doctor-notes` y animación `.animate-in`.

**Quién lo invoca:** Angular lo encapsula en `MascotaDetailComponent`.

**Quién lo usa:** Solo aplica al template de este componente.

```scss
@use '../../acceso-mascota.shared';

```

---

## `src/app/pages/acceso-mascota/components/flow-steps/flow-steps.component.ts`

**Qué hace:** Componente de indicador de progreso del flujo OTP. Input requerido: `pasoActual: PasoFlujo`. Define internamente el array de pasos (busqueda → coincidencia → otp-enviado → autorizado) con sus números y labels.

**Quién lo invoca:** `AfiliacionOtpComponent` via `<app-flow-steps [pasoActual]="pasoActual()">`.

**Quién lo usa:** El tipo `PasoFlujo` de los modelos centrales.

```typescript
import { Component, input } from '@angular/core';
import { PasoFlujo } from '../../../../core/models/access-flow.models';

@Component({
  selector: 'app-flow-steps',
  standalone: true,
  templateUrl: './flow-steps.component.html',
  styleUrl: './flow-steps.component.scss',
})
export class FlowStepsComponent {
  readonly pasoActual = input.required<PasoFlujo>();

  readonly pasos: ReadonlyArray<{
    id: PasoFlujo;
    numero: number;
    label: string;
  }> = [
    { id: 'busqueda', numero: 1, label: 'Buscar' },
    { id: 'coincidencia', numero: 2, label: 'Coincidencia' },
    { id: 'otp-enviado', numero: 3, label: 'OTP' },
    { id: 'autorizado', numero: 4, label: 'Acceso' },
  ];
}

```

---

## `src/app/pages/acceso-mascota/components/flow-steps/flow-steps.component.html`

**Qué hace:** Barra de progreso horizontal. Renderiza cada paso con `@for`, marcando `.active` el paso actual.

**Quién lo invoca:** `FlowStepsComponent` lo usa como template.

**Quién lo usa:** No emite eventos; es puramente visual.

```html
<nav class="flow-steps" aria-label="Pasos del flujo">
  @for (paso of pasos; track paso.id) {
    <div class="step" [class.active]="pasoActual() === paso.id">
      <span>{{ paso.numero }}</span>
      {{ paso.label }}
    </div>
  }
</nav>

```

---

## `src/app/pages/acceso-mascota/components/flow-steps/flow-steps.component.scss`

**Qué hace:** Estilos de la barra de pasos: `.flow-steps`, `.step` y `.step.active`.

**Quién lo invoca:** Angular lo encapsula en `FlowStepsComponent`.

**Quién lo usa:** Solo aplica al template de este componente.

```scss
@use '../../acceso-mascota.shared';

```

---

## `src/app/pages/acceso-mascota/components/afiliacion-flow/afiliacion-flow.component.ts`

**Qué hace:** Orquestador del tab 'Afiliación'. Maneja el signal `subTabActual` ('otp' | 'registro') para alternar entre el flujo de validación OTP y el registro de nueva mascota/propietario.

**Quién lo invoca:** `AccesoMascotaComponent` cuando `tabActual() === 'afiliacion'`.

**Quién lo usa:** `AfiliacionOtpComponent` y `AfiliacionRegistroComponent`.

```typescript
import { Component, signal } from '@angular/core';
import { AfiliacionOtpComponent } from './components/afiliacion-otp/afiliacion-otp.component';
import { AfiliacionRegistroComponent } from './components/afiliacion-registro/afiliacion-registro.component';

@Component({
  selector: 'app-afiliacion-flow',
  standalone: true,
  imports: [AfiliacionOtpComponent, AfiliacionRegistroComponent],
  templateUrl: './afiliacion-flow.component.html',
  styleUrl: './afiliacion-flow.component.scss',
})
export class AfiliacionFlowComponent {
  subTabActual = signal<'otp' | 'registro'>('otp');
}

```

---

## `src/app/pages/acceso-mascota/components/afiliacion-flow/afiliacion-flow.component.html`

**Qué hace:** Layout del tab Afiliación. Header con título, sub-tabs ('Validación OTP' / 'Nueva Afiliación') y renderizado condicional de `<app-afiliacion-otp>` o `<app-afiliacion-registro>`.

**Quién lo invoca:** `AfiliacionFlowComponent` lo usa como template.

**Quién lo usa:** Instancia `AfiliacionOtpComponent` y `AfiliacionRegistroComponent`.

```html
<header class="hero">
  <div>
    <p class="eyebrow">VetRed · Red veterinaria</p>
    <h1>Gestión de Afiliaciones</h1>
    <p class="hero-text">
      Seleccione el tipo de afiliación: validar una mascota existente en la red mediante OTP o registrar una nueva mascota/propietario.
    </p>
  </div>
</header>

<div class="sub-tabs-wrapper">
  <nav class="sub-tabs-container">
    <button 
      class="sub-tab-btn" 
      [class.active]="subTabActual() === 'otp'" 
      (click)="subTabActual.set('otp')">
      Validación OTP (Mascota en Red)
    </button>
    <button 
      class="sub-tab-btn" 
      [class.active]="subTabActual() === 'registro'" 
      (click)="subTabActual.set('registro')">
      Nueva Afiliación (Mascota Nueva)
    </button>
  </nav>
</div>

<div class="sub-tab-content">
  @if (subTabActual() === 'otp') {
    <app-afiliacion-otp />
  } @else {
    <app-afiliacion-registro />
  }
</div>


```

---

## `src/app/pages/acceso-mascota/components/afiliacion-flow/afiliacion-flow.component.scss`

**Qué hace:** Estilos del orquestador de afiliación: `.sub-tabs-wrapper`, `.sub-tabs-container`, `.sub-tab-btn` y `.sub-tab-content`.

**Quién lo invoca:** Angular lo encapsula en `AfiliacionFlowComponent`.

**Quién lo usa:** Solo aplica al template de este componente.

```scss
@use '../../acceso-mascota.shared';

:host {
  display: block;
  width: 100%;
}

.sub-tabs-wrapper {
  width: min(1180px, 100%);
  margin-inline: auto;
  margin-bottom: 2rem;
}

.sub-tabs-container {
  display: flex;
  gap: 0.5rem;
  background: var(--surface-color);
  padding: 0.4rem;
  border-radius: 14px;
  width: fit-content;
  border: 1px solid var(--border-strong);
  box-shadow: var(--shadow-md);
}

.sub-tab-btn {
  padding: 0.7rem 1.4rem;
  border: 1px solid transparent;
  background: transparent;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 700;
  color: var(--text-muted);
  font-size: 0.8rem;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);

  &:hover {
    background: var(--surface-raised);
    color: var(--primary-color);
    border-color: var(--border-color);
  }

  &.active {
    background: var(--surface-raised);
    color: var(--primary-color);
    border-color: var(--primary-color);
    box-shadow: var(--shadow-glow);
  }
}

.sub-tab-content {
  width: min(1180px, 100%);
  margin-inline: auto;
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(5px); }
  to { opacity: 1; transform: translateY(0); }
}

```

---

## `src/app/pages/acceso-mascota/components/afiliacion-flow/components/afiliacion-otp/afiliacion-otp.component.ts`

**Qué hace:** Componente principal del flujo OTP. Gestiona 5 signals de estado (`pasoActual`, `criterioBusqueda`, `otpIngresado`, `mascota`, `propietario`, etc.) y orquesta los 5 pasos: busqueda → coincidencia → otp-enviado → autorizado/rechazado. Métodos: `buscarMascota()`, `solicitarOtp()`, `validarOtp()`, `intentarNuevamente()`, `reiniciarFlujo()`. Integra búsqueda por voz.

**Quién lo invoca:** `AfiliacionFlowComponent` cuando `subTabActual() === 'otp'`.

**Quién lo usa:** `MascotaAccessService` (toda la lógica de negocio), `SpeechRecognitionService` (voz) y `FlowStepsComponent` (barra de progreso).

```typescript
import { JsonPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  AuditoriaAcceso,
  ConsentimientoSimulado,
  InformacionCompartida,
  MascotaCoincidencia,
  PropietarioResumen,
  PasoFlujo,
} from '../../../../../../core/models/access-flow.models';
import { MascotaAccessService } from '../../../../../../core/services/mascota-access.service';
import { SpeechRecognitionService } from '../../../../services/speech-recognition.service';
import { FlowStepsComponent } from '../../../flow-steps/flow-steps.component';

@Component({
  selector: 'app-afiliacion-otp',
  standalone: true,
  imports: [FormsModule, JsonPipe, FlowStepsComponent],
  templateUrl: './afiliacion-otp.component.html',
  styleUrl: './afiliacion-otp.component.scss',
})
export class AfiliacionOtpComponent {
  readonly pasoActual = signal<PasoFlujo>('busqueda');
  readonly criterioBusqueda = signal('');
  readonly otpIngresado = signal('');
  readonly mensajeBusqueda = signal('');

  readonly mascota = signal<MascotaCoincidencia | null>(null);
  readonly propietario = signal<PropietarioResumen | null>(null);
  readonly informacionCompartida = signal<InformacionCompartida | null>(null);
  readonly consentimiento = signal<ConsentimientoSimulado | null>(null);
  readonly auditoria = signal<AuditoriaAcceso | null>(null);
  readonly otpDemo = signal('');

  private readonly accessService = inject(MascotaAccessService);
  private readonly speechRecognitionService = inject(SpeechRecognitionService);

  readonly veterinariaSolicitante = this.accessService.veterinariaSolicitante;
  readonly usuarioSolicitante = this.accessService.usuarioSolicitante;
  readonly estaEscuchando = this.speechRecognitionService.estaEscuchando;

  readonly puedeBuscar = computed(() => this.criterioBusqueda().trim().length > 0);
  readonly puedeValidarOtp = computed(() => this.otpIngresado().trim().length === 6);

  async activarBusquedaVoz(): Promise<void> {
    try {
      const transcript = await this.speechRecognitionService.iniciarReconocimiento();
      this.criterioBusqueda.set(transcript);
    } catch (error) {
      this.mensajeBusqueda.set(String(error));
    }
  }

  buscarMascota(): void {
    const resultado = this.accessService.buscarMascota(this.criterioBusqueda());

    if (!resultado.encontrado || !resultado.mascota || !resultado.propietario) {
      this.mensajeBusqueda.set(
        'No se encontró una coincidencia. Pruebe con MICRO-778899, Luna o juan@email.com.'
      );
      return;
    }

    this.mascota.set(resultado.mascota);
    this.propietario.set(resultado.propietario);
    this.mensajeBusqueda.set('');
    this.pasoActual.set('coincidencia');
  }

  solicitarOtp(): void {
    const respuesta = this.accessService.enviarOtp();

    this.otpDemo.set(respuesta.otpDemo);
    this.otpIngresado.set('');
    this.pasoActual.set('otp-enviado');
  }

  validarOtp(): void {
    const valido = this.accessService.validarOtp(this.otpIngresado());

    if (!valido) {
      this.auditoria.set(this.accessService.crearAuditoria('rechazado'));
      this.pasoActual.set('rechazado');
      return;
    }

    const mascota = this.mascota();
    const propietario = this.propietario();

    if (!mascota || !propietario) {
      this.reiniciarFlujo();
      return;
    }

    this.consentimiento.set(
      this.accessService.crearConsentimiento(mascota.id, propietario.id)
    );
    this.informacionCompartida.set(this.accessService.obtenerInformacionCompartida());
    this.auditoria.set(this.accessService.crearAuditoria('autorizado'));
    this.pasoActual.set('autorizado');
  }

  intentarNuevamente(): void {
    this.otpIngresado.set('');
    this.pasoActual.set('otp-enviado');
  }

  reiniciarFlujo(): void {
    this.pasoActual.set('busqueda');
    this.criterioBusqueda.set('');
    this.otpIngresado.set('');
    this.mensajeBusqueda.set('');
    this.mascota.set(null);
    this.propietario.set(null);
    this.informacionCompartida.set(null);
    this.consentimiento.set(null);
    this.auditoria.set(null);
    this.otpDemo.set('');
  }
}

```

---

## `src/app/pages/acceso-mascota/components/afiliacion-flow/components/afiliacion-otp/afiliacion-otp.component.html`

**Qué hace:** Template del flujo OTP con 5 paneles condicionales por `pasoActual()`: (1) busqueda: input + voz + hint demo, (2) coincidencia: pet-card enmascarada + aviso de privacidad, (3) otp-enviado: 6 inputs de dígito + OTP demo visible, (4) autorizado: consentimiento + información clínica compartida + auditoría, (5) rechazado: mensaje de error + opciones de reintento.

**Quién lo invoca:** `AfiliacionOtpComponent` lo usa como template.

**Quién lo usa:** Instancia `<app-flow-steps>` para la barra de progreso.

```html
<app-flow-steps [pasoActual]="pasoActual()" />

<main class="layout">
  <section class="main-card">
    @if (pasoActual() === 'busqueda') {
      <div class="panel">
        <div class="panel-header">
          <p class="eyebrow">Paso 1</p>
          <h2>Buscar mascota en la red</h2>
          <p>
            Ingrese microchip, nombre de mascota o correo del propietario. El sistema solo mostrará coincidencia limitada antes de la autorización.
          </p>
        </div>

        <label class="form-field">
          <span>Criterio de búsqueda</span>
          <div class="input-with-action">
            <input
              type="text"
              [ngModel]="criterioBusqueda()"
              (ngModelChange)="criterioBusqueda.set($event)"
              placeholder="Ej: MICRO-778899"
            />
            <button
              class="voice-btn"
              [class.listening]="estaEscuchando()"
              type="button"
              title="Búsqueda por sonido"
              (click)="activarBusquedaVoz()"
            >
              🎤
            </button>
          </div>
        </label>

        @if (mensajeBusqueda()) {
          <div class="alert danger">{{ mensajeBusqueda() }}</div>
        }

        <div class="hint-card">
          <strong>Datos demo</strong>
          <p>Pruebe con <code>MICRO-778899</code>, <code>Luna</code> o <code>juan&#64;email.com</code>.</p>
        </div>

        <button class="primary-btn" type="button" [disabled]="!puedeBuscar()" (click)="buscarMascota()">
          Buscar mascota
        </button>
      </div>
    }

    @if (pasoActual() === 'coincidencia') {
      <div class="panel">
        <div class="alert info">Se encontró una posible mascota registrada en la red.</div>

        @if (mascota(); as pet) {
          <article class="pet-card restricted">
            <div class="avatar">🐶</div>
            <div>
              <p class="eyebrow">Coincidencia limitada</p>
              <h2>{{ pet.nombre }}</h2>
              <p>{{ pet.especie }} · {{ pet.raza }} · {{ pet.sexo }}</p>
              <p>Microchip: {{ pet.microchipMasked }}</p>
            </div>
          </article>
        }

        <section class="privacy-box">
          <h3>Información protegida antes del consentimiento</h3>
          <p>
            La veterinaria solicitante todavía no puede ver historial clínico, veterinaria origen, facturas, notas internas ni lista completa de mascotas del propietario.
          </p>
        </section>

        <div class="actions">
          <button class="primary-btn" type="button" (click)="solicitarOtp()">
            Solicitar autorización por OTP
          </button>
          <button class="secondary-btn" type="button" (click)="reiniciarFlujo()">
            Cancelar
          </button>
        </div>
      </div>
    }

    @if (pasoActual() === 'otp-enviado') {
      <div class="panel">
        @if (propietario(); as owner) {
          <div class="alert success">
            Se envió un código OTP al correo {{ owner.correoMasked }}.
          </div>
        }

        <div class="panel-header">
          <p class="eyebrow">Paso 3</p>
          <h2>Validar autorización del propietario</h2>
          <p>
            El código vence en 10 minutos, es de un solo uso y permite crear un consentimiento con alcance limitado.
          </p>
        </div>

        <div class="otp-card">
          <span>OTP demo</span>
          <strong>{{ otpDemo() }}</strong>
        </div>

        <label class="form-field">
          <span>Código OTP</span>
          <input
            type="text"
            maxlength="6"
            inputmode="numeric"
            [ngModel]="otpIngresado()"
            (ngModelChange)="otpIngresado.set($event)"
            placeholder="Ingrese el código de 6 dígitos"
          />
        </label>

        <section class="scope-card">
          <h3>Alcance autorizado por defecto</h3>
          <ul>
            <li>Datos básicos de la mascota.</li>
            <li>Contacto mínimo del propietario.</li>
            <li>Vacunas y documentos sanitarios.</li>
            <li>Alergias, condiciones críticas y medicación activa.</li>
            <li>Resumen clínico, no historial completo.</li>
          </ul>
        </section>

        <div class="actions">
          <button class="primary-btn" type="button" [disabled]="!puedeValidarOtp()" (click)="validarOtp()">
            Validar OTP y autorizar
          </button>
          <button class="secondary-btn" type="button" (click)="reiniciarFlujo()">
            Cancelar solicitud
          </button>
        </div>
      </div>
    }

    @if (pasoActual() === 'rechazado') {
      <div class="panel">
        <div class="alert danger">El código ingresado no es válido o ha expirado.</div>
        <h2>Autorización rechazada</h2>
        <p>Verifique el código con el propietario o solicite uno nuevo.</p>

        @if (auditoria(); as log) {
          <div class="audit-box">
            <strong>Auditoría:</strong> {{ log.fecha }} · {{ log.accion }} · Resultado: {{ log.resultado }}.
          </div>
        }

        <div class="actions">
          <button class="primary-btn" type="button" (click)="intentarNuevamente()">
            Intentar nuevamente
          </button>
          <button class="secondary-btn" type="button" (click)="reiniciarFlujo()">
            Volver a buscar
          </button>
        </div>
      </div>
    }

    @if (pasoActual() === 'autorizado') {
      <div class="panel">
        <div class="alert success">
          Autorización validada. La mascota fue vinculada a esta veterinaria con información compartible.
        </div>

        @if (mascota(); as pet) {
          <article class="pet-card profile">
            <div class="avatar large">🐶</div>
            <div>
              <p class="eyebrow">Ficha compartida</p>
              <h2>{{ pet.nombre }}</h2>
              <p>{{ pet.especie }} · {{ pet.raza }} · {{ pet.sexo }}</p>
              <p>Microchip: {{ pet.microchip }}</p>
            </div>
          </article>
        }

        <div class="grid">
          @if (propietario(); as owner) {
            <article class="info-card">
              <h3>Propietario</h3>
              <p>{{ owner.nombre }}</p>
              <p>{{ owner.telefono }}</p>
              <p>{{ owner.correoMasked }}</p>
            </article>
          }

          @if (informacionCompartida(); as info) {
            <article class="info-card">
              <h3>Alergias</h3>
              @for (item of info.alergias; track item) {
                <p>{{ item }}</p>
              }
            </article>

            <article class="info-card">
              <h3>Condiciones</h3>
              @for (item of info.condiciones; track item) {
                <p>{{ item }}</p>
              }
            </article>

            <article class="info-card">
              <h3>Medicación</h3>
              @for (item of info.medicacion; track item) {
                <p>{{ item }}</p>
              }
            </article>
          }
        </div>

        @if (informacionCompartida(); as info) {
          <section class="shared-section">
            <h3>Vacunas compartidas</h3>
            <div class="table">
              <div class="table-row header">
                <span>Vacuna</span>
                <span>Aplicación</span>
                <span>Próxima dosis</span>
                <span>Lote</span>
              </div>
              @for (vacuna of info.vacunas; track vacuna.nombre) {
                <div class="table-row">
                  <span>{{ vacuna.nombre }}</span>
                  <span>{{ vacuna.fechaAplicacion }}</span>
                  <span>{{ vacuna.proximaDosis }}</span>
                  <span>{{ vacuna.lote }}</span>
                </div>
              }
            </div>
          </section>

          <section class="shared-section">
            <h3>Resumen clínico autorizado</h3>
            <p>{{ info.resumenClinico }}</p>
          </section>

          <section class="shared-section">
            <h3>Documentos compartibles</h3>
            <div class="chips">
              @for (doc of info.documentos; track doc) {
                <span>{{ doc }}</span>
              }
            </div>
          </section>
        }

        <section class="restricted-section">
          <h3>Información no compartida</h3>
          <ul>
            <li>Notas privadas de la veterinaria anterior.</li>
            <li>Facturas, precios, pagos y saldos.</li>
            <li>Comentarios administrativos o comerciales.</li>
            <li>Historial completo no autorizado.</li>
            <li>Lista de clientes o pacientes de otra veterinaria.</li>
          </ul>
        </section>

        @if (consentimiento(); as consent) {
          <section class="technical-box">
            <h3>Consentimiento creado</h3>
            <pre>{{ consent | json }}</pre>
          </section>
        }

        @if (auditoria(); as log) {
          <div class="audit-box">
            <strong>Auditoría:</strong> {{ log.fecha }} · {{ log.usuario }} · {{ log.accion }} · Resultado: {{ log.resultado }}.
          </div>
        }

        <button class="secondary-btn" type="button" (click)="reiniciarFlujo()">
          Simular otro acceso
        </button>
      </div>
    }
  </section>

  <aside class="side-panel">
    <h3>Reglas de confidencialidad</h3>
    <ul>
      <li>Antes del OTP solo se muestra información mínima.</li>
      <li>El consentimiento tiene alcance y vigencia.</li>
      <li>La veterinaria no ve la base completa de otra clínica.</li>
      <li>Las notas internas y facturación no se comparten.</li>
      <li>Todo acceso queda auditado.</li>
    </ul>
  </aside>
</main>

```

---

## `src/app/pages/acceso-mascota/components/afiliacion-flow/components/afiliacion-otp/afiliacion-otp.component.scss`

**Qué hace:** Estilos específicos del flujo OTP: `.otp-inputs` (6 cajas de dígito), `.pet-card.restricted`, `.privacy-box`, `.info-shared`, `.consent-box`, `.audit-box` y `.otp-hint`.

**Quién lo invoca:** Angular lo encapsula en `AfiliacionOtpComponent`.

**Quién lo usa:** Solo aplica al template de este componente.

```scss
@use '../../../../acceso-mascota.shared';

```

---

## `src/app/pages/acceso-mascota/components/afiliacion-flow/components/afiliacion-registro/afiliacion-registro.component.ts`

**Qué hace:** Formulario de registro de nueva mascota y propietario. Busca propietario por email (reutilizando `MascotaAccessService.buscarMascota()`). Si no existe, muestra formulario de nuevo propietario con token de invitación y password temporal generados aleatoriamente. Si existe, muestra sus datos. En ambos casos permite registrar una mascota nueva. `registrarTodo()` actualmente solo hace `console.log` + `alert()` (pendiente de conectar a API).

**Quién lo invoca:** `AfiliacionFlowComponent` cuando `subTabActual() === 'registro'`.

**Quién lo usa:** `MascotaAccessService` para buscar propietario existente.

```typescript
import { Component, signal, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MascotaAccessService } from '../../../../../../core/services/mascota-access.service';
import { PropietarioResumen } from '../../../../../../core/models/access-flow.models';

@Component({
  selector: 'app-afiliacion-registro',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './afiliacion-registro.component.html',
  styleUrl: './afiliacion-registro.component.scss',
})
export class AfiliacionRegistroComponent {
  private readonly accessService = inject(MascotaAccessService);

  readonly emailBusqueda = signal('');
  readonly propietarioEncontrado = signal<PropietarioResumen | null>(null);
  readonly haBuscado = signal(false);

  // Formulario Propietario Nuevo
  readonly nombrePropietario = signal('');
  readonly telefonoPropietario = signal('');
  readonly passwordTemporal = signal('VetRed2026!');
  readonly tokenSimulado = signal('INV-' + Math.random().toString(36).substring(2, 9).toUpperCase());

  // Formulario Mascota Nueva
  readonly nombreMascota = signal('');
  readonly especieMascota = signal('Canino');
  readonly razaMascota = signal('');
  readonly sexoMascota = signal('Macho');
  readonly microchipMascota = signal('');

  readonly puedeBuscar = computed(() => {
    const email = this.emailBusqueda().trim();
    return email.length > 0 && email.includes('@');
  });

  buscarPropietario(): void {
    if (!this.puedeBuscar()) return;

    this.haBuscado.set(true);
    const resultado = this.accessService.buscarMascota(this.emailBusqueda());
    
    if (resultado.encontrado && resultado.propietario) {
      this.propietarioEncontrado.set(resultado.propietario);
    } else {
      this.propietarioEncontrado.set(null);
    }
  }

  registrarTodo(): void {
    const data = {
      propietario: this.propietarioEncontrado() || {
        nombre: this.nombrePropietario(),
        correo: this.emailBusqueda(),
        telefono: this.telefonoPropietario(),
        password: this.passwordTemporal(),
        token: this.tokenSimulado()
      },
      mascota: {
        nombre: this.nombreMascota(),
        especie: this.especieMascota(),
        raza: this.razaMascota(),
        sexo: this.sexoMascota(),
        microchip: this.microchipMascota()
      }
    };

    console.log('Registrando:', data);
    alert('Simulación: Registro completado con éxito.');
    this.reiniciar();
  }

  reiniciar(): void {
    this.emailBusqueda.set('');
    this.propietarioEncontrado.set(null);
    this.haBuscado.set(false);
    this.nombrePropietario.set('');
    this.telefonoPropietario.set('');
    this.nombreMascota.set('');
    this.razaMascota.set('');
    this.microchipMascota.set('');
  }
}

```

---

## `src/app/pages/acceso-mascota/components/afiliacion-flow/components/afiliacion-registro/afiliacion-registro.component.html`

**Qué hace:** Layout de dos columnas: formulario principal (búsqueda de propietario → formulario condicional de nuevo propietario o confirmación de existente → formulario de mascota → botón 'Completar Afiliación') y sidebar con explicación del proceso de invitación.

**Quién lo invoca:** `AfiliacionRegistroComponent` lo usa como template.

**Quién lo usa:** No instancia sub-componentes; es un formulario standalone.

```html
<main class="layout animate-in">
  <section class="main-card">
    <div class="panel">
      <div class="panel-header">
        <p class="eyebrow">Nueva Afiliación</p>
        <h2>Vincular Mascota y Propietario</h2>
        <p>Busque al propietario por correo. Si no existe, podrá registrarlo en la red.</p>
      </div>

      <div class="search-section">
        <label class="form-field">
          <span>Correo del propietario</span>
          <div class="input-with-action">
            <input
              type="email"
              [(ngModel)]="emailBusqueda"
              placeholder="Ej: nuevo.propietario@email.com"
            />
            <button
              class="primary-btn"
              type="button"
              [disabled]="!puedeBuscar()"
              (click)="buscarPropietario()"
            >
              Buscar
            </button>
          </div>
        </label>
      </div>

      @if (haBuscado()) {
        <div class="registration-form animate-in">
          @if (!propietarioEncontrado()) {
            <section class="form-section highlight">
              <h3>Registro de Nuevo Propietario</h3>
              <p class="small-text">Este correo no está en la red. Complete los datos para invitarlo.</p>
              
              <div class="grid">
                <label class="form-field">
                  <span>Nombre completo</span>
                  <input type="text" [(ngModel)]="nombrePropietario" placeholder="Nombre del propietario" />
                </label>
                <label class="form-field">
                  <span>Teléfono</span>
                  <input type="text" [(ngModel)]="telefonoPropietario" placeholder="Ej: +57 300 0000000" />
                </label>
              </div>

              <div class="invitation-details">
                <div class="info-item"><span>Token de invitación</span><strong>{{ tokenSimulado() }}</strong></div>
                <div class="info-item"><span>Password temporal</span><strong>{{ passwordTemporal() }}</strong></div>
              </div>
            </section>
          } @else {
            <div class="alert success">
              Propietario encontrado: <strong>{{ propietarioEncontrado()?.nombre }}</strong>
            </div>
          }

          <section class="form-section pet-form">
            <h3>Datos de la Mascota</h3>
            <div class="grid">
              <label class="form-field">
                <span>Nombre</span>
                <input type="text" [(ngModel)]="nombreMascota" placeholder="Nombre de la mascota" />
              </label>
              <label class="form-field">
                <span>Microchip (opcional)</span>
                <input type="text" [(ngModel)]="microchipMascota" placeholder="Ej: MICRO-000000" />
              </label>
              <label class="form-field">
                <span>Especie</span>
                <select [(ngModel)]="especieMascota">
                  <option value="Canino">Canino</option>
                  <option value="Felino">Felino</option>
                  <option value="Otro">Otro</option>
                </select>
              </label>
              <label class="form-field">
                <span>Sexo</span>
                <select [(ngModel)]="sexoMascota">
                   <option value="Macho">Macho</option>
                   <option value="Hembra">Hembra</option>
                </select>
              </label>
            </div>
            <label class="form-field">
              <span>Raza</span>
              <input type="text" [(ngModel)]="razaMascota" placeholder="Ej: Golden Retriever" />
            </label>
          </section>

          <div class="actions">
            <button class="primary-btn" type="button" (click)='registrarTodo()'>
              Completar Afiliación
            </button>
            <button class="secondary-btn" type="button" (click)="reiniciar()">
              Cancelar
            </button>
          </div>
        </div>
      }
    </div>
  </section>

  <aside class="side-panel">
    <h3>Proceso de Invitación</h3>
    <ul>
      <li>Si el propietario es nuevo, recibirá un correo con su acceso.</li>
      <li>Deberá usar el token para validar su identidad.</li>
      <li>Se le asignará una contraseña temporal para su primer ingreso.</li>
      <li>Una vez acepte, la mascota quedará vinculada automáticamente.</li>
    </ul>
  </aside>
</main>

```

---

## `src/app/pages/acceso-mascota/components/afiliacion-flow/components/afiliacion-registro/afiliacion-registro.component.scss`

**Qué hace:** Estilos del formulario de registro: `.search-section`, `.registration-form`, `.form-section.highlight`, `.invitation-details`, `.pet-form`, `.grid` y `.small-text`.

**Quién lo invoca:** Angular lo encapsula en `AfiliacionRegistroComponent`.

**Quién lo usa:** Solo aplica al template de este componente.

```scss
@use '../../../../acceso-mascota.shared';

.form-section {
  background: var(--surface-raised);
  border-radius: 16px;
  padding: 1.75rem;
  margin-bottom: 1.5rem;
  border: 1px solid var(--border-strong);
  box-shadow: var(--shadow-sm);

  h3 {
    margin-top: 0;
    margin-bottom: 1rem;
    font-size: 1rem;
    color: var(--primary-color);
    font-weight: 800;
  }

  &.highlight {
    background: rgba(var(--primary-rgb), 0.08);
    border-color: var(--primary-color);
    box-shadow: var(--shadow-glow);
  }

  .grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .form-field {
    max-width: 100%;
    margin: 0.75rem 0;
  }
}

.small-text {
  font-size: 0.85rem;
  color: var(--text-muted);
  margin-bottom: 1rem;
}

.invitation-details {
  display: flex;
  gap: 2rem;
  margin-top: 1.25rem;
  padding: 1rem;
  background: var(--surface-color);
  border-radius: 12px;
  border: 1px dashed rgba(var(--primary-rgb), 0.4);

  .info-item {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;

    span {
      font-size: 0.65rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
      font-weight: 700;
    }

    strong {
      color: var(--primary-color);
      font-size: 0.9rem;
    }
  }
}

.pet-form {
  border-left: 4px solid var(--accent-color);
}

.registration-form {
  margin-top: 1.5rem;
  animation: slideUp 0.3s ease-out;
}

.search-section {
  .form-field {
    max-width: 100%;
  }
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}


```

---

