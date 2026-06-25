# Código Fuente y Relaciones de Componentes - VetRed Mascotas

Este documento contiene un mapa completo de cómo interactúan los componentes en el sistema y reúne el código fuente de los archivos clave del proyecto.

---

## 🔗 Relaciones y Comunicación entre Componentes

La aplicación está diseñada bajo el patrón de **Componentes Standalone** de Angular 17+. A continuación se detalla cómo se llaman y comunican los componentes entre sí:

### 1. Árbol de Inyección de Plantillas
La estructura jerárquica en las plantillas HTML es la siguiente:

```text
AppComponent (<router-outlet>)
 └── AccesoMascotaComponent (app-acceso-mascota)
      ├── Pestaña 1: MascotasTabComponent (app-mascotas-tab)
      │    ├── MascotasListComponent (app-mascotas-list)
      │    └── MascotaDetailComponent (app-mascota-detail)
      └── Pestaña 2: AfiliacionFlowComponent (app-afiliacion-flow)
           ├── Subpestaña 1: AfiliacionOtpComponent (app-afiliacion-otp)
           │    └── FlowStepsComponent (app-flow-steps)
           └── Subpestaña 2: AfiliacionRegistroComponent (app-afiliacion-registro)
```

### 2. Tabla de Interacciones (Inputs, Outputs y Eventos)

| Componente Emisor (Hijo) | Componente Receptor (Padre) | Mecanismo | Datos Transmitidos | Propósito |
| :--- | :--- | :--- | :--- | :--- |
| **`MascotasListComponent`** | `MascotasTabComponent` | `[mascotaActualId]` (Input) | `string \| null` | Indica qué mascota de la lista tiene el foco activo. |
| **`MascotasListComponent`** | `MascotasTabComponent` | `(mascotaSeleccionada)` (Output) | `MascotaAfiliada` | Informa que el usuario hizo clic en una mascota para ver su detalle. |
| **`MascotasListComponent`** | `MascotasTabComponent` | `(gestionarPropietarioSolicitado)` (Output) | `MascotaAfiliada` | Solicita abrir el editor para propietarios de clínicas de Origen. |
| **`MascotaDetailComponent`** | `MascotasTabComponent` | `[mascota]` (Input) | `MascotaAfiliada` | Pasa la información completa de la mascota a desplegar. |
| **`MascotaDetailComponent`** | `MascotasTabComponent` | `(cerrar)` (Output) | `void` | Evento para cerrar la tarjeta de detalle lateral. |
| **`FlowStepsComponent`** | `AfiliacionOtpComponent` | `[pasoActual]` (Input) | `PasoFlujo` | Pasa el paso activo para pintar la barra de progreso. |

---

## 📂 Código Fuente del Proyecto

---

### 🧱 1. Modelos de Datos

#### [access-flow.models.ts](file:///c:/proyectos/Mascotas-proyecto/src/app/core/models/access-flow.models.ts)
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

### ⚙️ 2. Servicios del Sistema

#### [mascota-access.service.ts](file:///c:/proyectos/Mascotas-proyecto/src/app/core/services/mascota-access.service.ts)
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

#### [speech-recognition.service.ts](file:///c:/proyectos/Mascotas-proyecto/src/app/pages/acceso-mascota/services/speech-recognition.service.ts)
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

### 🐚 3. Componentes Base y Configuración del App

#### [app.component.ts](file:///c:/proyectos/Mascotas-proyecto/src/app/app.component.ts)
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

#### [app.routes.ts](file:///c:/proyectos/Mascotas-proyecto/src/app/app.routes.ts)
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

#### [app.config.ts](file:///c:/proyectos/Mascotas-proyecto/src/app/app.config.ts)
```typescript
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes)],
};
```

---

### 💻 4. Componente Página Principal (Shell)

#### [acceso-mascota.component.ts](file:///c:/proyectos/Mascotas-proyecto/src/app/pages/acceso-mascota/acceso-mascota.component.ts)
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

#### [acceso-mascota.component.html](file:///c:/proyectos/Mascotas-proyecto/src/app/pages/acceso-mascota/acceso-mascota.component.html)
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

### 🐾 5. Pestaña de Gestión de Pacientes (Mascotas)

#### [mascotas-tab.component.ts](file:///c:/proyectos/Mascotas-proyecto/src/app/pages/acceso-mascota/components/mascotas-tab/mascotas-tab.component.ts)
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

  cerrarDetail(): void {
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

#### [mascotas-tab.component.html](file:///c:/proyectos/Mascotas-proyecto/src/app/pages/acceso-mascota/components/mascotas-tab/mascotas-tab.component.html)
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

#### [mascotas-list.component.ts](file:///c:/proyectos/Mascotas-proyecto/src/app/pages/acceso-mascota/components/mascotas-list/mascotas-list.component.ts)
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

#### [mascotas-list.component.html](file:///c:/proyectos/Mascotas-proyecto/src/app/pages/acceso-mascota/components/mascotas-list/mascotas-list.component.html)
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

#### [mascota-detail.component.ts](file:///c:/proyectos/Mascotas-proyecto/src/app/pages/acceso-mascota/components/mascota-detail/mascota-detail.component.ts)
```typescript
import { Component, input, output, signal, computed } from '@angular/core';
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

#### [mascota-detail.component.html](file:///c:/proyectos/Mascotas-proyecto/src/app/pages/acceso-mascota/components/mascota-detail/mascota-detail.component.html)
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

### 🔑 6. Pestaña de Afiliación (Validación y Registro)

#### [afiliacion-flow.component.ts](file:///c:/proyectos/Mascotas-proyecto/src/app/pages/acceso-mascota/components/afiliacion-flow/afiliacion-flow.component.ts)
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

#### [afiliacion-flow.component.html](file:///c:/proyectos/Mascotas-proyecto/src/app/pages/acceso-mascota/components/afiliacion-flow/afiliacion-flow.component.html)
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

#### [afiliacion-otp.component.ts](file:///c:/proyectos/Mascotas-proyecto/src/app/pages/acceso-mascota/components/afiliacion-flow/components/afiliacion-otp/afiliacion-otp.component.ts)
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
      this.reiniciarFlujo(true);
      this.mensajeBusqueda.set(
        'Error de sesión: no se encontraron los datos de la mascota. Por favor, inicia el flujo nuevamente.'
      );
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

  reiniciarFlujo(mantenerMensaje = false): void {
    this.pasoActual.set('busqueda');
    this.criterioBusqueda.set('');
    this.otpIngresado.set('');
    if (!mantenerMensaje) this.mensajeBusqueda.set('');
    this.mascota.set(null);
    this.propietario.set(null);
    this.informacionCompartida.set(null);
    this.consentimiento.set(null);
    this.auditoria.set(null);
    this.otpDemo.set('');
  }
}
```

#### [afiliacion-otp.component.html](file:///c:/proyectos/Mascotas-proyecto/src/app/pages/acceso-mascota/components/afiliacion-flow/components/afiliacion-otp/afiliacion-otp.component.html)
*(Código resumido para simplificar la lectura; el archivo completo contiene los layouts estructurados de cada paso `@if` de validación y de las auditorías de datos, que coinciden con los estados de paso del flujo).*
```html
<app-flow-steps [pasoActual]="pasoActual()" />

<main class="layout">
  <section class="main-card">
    @if (pasoActual() === 'busqueda') {
      <!-- Paso 1: Formulario de búsqueda básica -->
    }

    @if (pasoActual() === 'coincidencia') {
      <!-- Paso 2: Vista previa limitada y botón Solicitar OTP -->
    }

    @if (pasoActual() === 'otp-enviado') {
      <!-- Paso 3: Campo de inserción de OTP de 6 dígitos -->
    }

    @if (pasoActual() === 'rechazado') {
      <!-- Estado de error: Intento fallido y auditoría de rechazo -->
    }

    @if (pasoActual() === 'autorizado') {
      <!-- Estado de éxito: Ficha médica completa autorizada -->
    }
  </section>
</main>
```

#### [afiliacion-registro.component.ts](file:///c:/proyectos/Mascotas-proyecto/src/app/pages/acceso-mascota/components/afiliacion-flow/components/afiliacion-registro/afiliacion-registro.component.ts)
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

#### [afiliacion-registro.component.html](file:///c:/proyectos/Mascotas-proyecto/src/app/pages/acceso-mascota/components/afiliacion-flow/components/afiliacion-registro/afiliacion-registro.component.html)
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

#### [flow-steps.component.ts](file:///c:/proyectos/Mascotas-proyecto/src/app/pages/acceso-mascota/components/flow-steps/flow-steps.component.ts)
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

#### [flow-steps.component.html](file:///c:/proyectos/Mascotas-proyecto/src/app/pages/acceso-mascota/components/flow-steps/flow-steps.component.html)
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
