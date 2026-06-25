# Diagramas UML del Flujo de Componentes - VetRed Mascotas

Este documento contiene la representación gráfica en UML (Diagrama de Componentes y Diagrama de Secuencia) de cómo se acoplan y comunican las distintas piezas del sistema.

---

## 🏗️ 1. Diagrama de Componentes UML

Este diagrama muestra la estructura estática de la aplicación. Representa los componentes como bloques de la interfaz de usuario, indicando cómo los componentes padres proveen datos (Inputs) y cómo reaccionan a los eventos (Outputs) de sus hijos.

```mermaid
classDiagram
    class AppComponent {
        <<component>>
        +template: router-outlet
    }
    
    class AccesoMascotaComponent {
        <<component>>
        +tabActual: Signal
        -- HTML --
        +app-mascotas-tab
        +app-afiliacion-flow
    }

    class MascotasTabComponent {
        <<component>>
        +mascotaSeleccionada: Signal
        +totalMascotas: number
        +cerrarDetalle()
        +seleccionarMascota()
        -- HTML --
        +app-mascotas-list
        +app-mascota-detail
    }

    class MascotasListComponent {
        <<component>>
        +mascotaActualId: Input
        +filtroMascotas: Signal
        +mascotaSeleccionada: Output
        +gestionarPropietarioSolicitado: Output
    }

    class MascotaDetailComponent {
        <<component>>
        +mascota: Input
        +tabDetalle: Signal
        +cerrar: Output
    }

    class SpeechRecognitionService {
        <<service>>
        +estaEscuchando: Signal
        +iniciarReconocimiento() Promise
    }

    AppComponent ..> AccesoMascotaComponent : Carga vía Router
    AccesoMascotaComponent --> MascotasTabComponent : Renderiza condicionalmente
    
    MascotasTabComponent --> MascotasListComponent : Inyecta
    MascotasTabComponent --> MascotaDetailComponent : Inyecta con @if
    
    MascotasListComponent ..> MascotasTabComponent : (mascotaSeleccionada) emite MascotaAfiliada
    MascotasTabComponent ..> MascotaDetailComponent : [mascota] envía MascotaAfiliada
    MascotaDetailComponent ..> MascotasTabComponent : (cerrar) emite evento void
    
    MascotasListComponent --> SpeechRecognitionService : Inyecta para búsqueda por voz
```

---

## 🔄 2. Diagrama de Secuencia UML

Este diagrama describe el flujo dinámico de eventos en tiempo de ejecución cuando el usuario **selecciona una mascota de la lista** para ver sus vacunas e información detallada, y luego la **cierra**.

```mermaid
sequenceDiagram
    autonumber
    actor Usuario
    participant List as MascotasListComponent
    participant Tab as MascotasTabComponent
    participant Detail as MascotaDetailComponent

    Note over Usuario, Detail: Flujo de Apertura del Detalle
    Usuario->>List: Hace clic en una mascota de la lista
    List->>Tab: Emite evento (mascotaSeleccionada) con datos de la mascota
    Tab->>Tab: Actualiza la señal mascotaSeleccionada.set(pet)
    Note over Tab: El bloque @if detecta la señal y renderiza el componente hijo
    Tab->>Detail: Instancia el componente y pasa [mascota]="pet"
    Detail->>Usuario: Muestra la información y tabs de Vacunas/Notas en pantalla

    Note over Usuario, Detail: Flujo de Navegación Interna
    Usuario->>Detail: Hace clic en pestaña "Vacunas"
    Detail->>Detail: Cambia la señal local tabDetalle.set('vacunas')
    Detail->>Usuario: Renderiza el listado de vacunas correspondientes

    Note over Usuario, Detail: Flujo de Cierre
    Usuario->>Detail: Hace clic en botón Cerrar (✕)
    Detail->>Tab: Emite evento (cerrar)
    Tab->>Tab: Restablece señal mascotaSeleccionada.set(null)
    Note over Tab: El bloque @if destruye a MascotaDetailComponent
    Tab->>Usuario: Desaparece el panel de detalle de la pantalla
```
