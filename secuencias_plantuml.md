# Especificaciones de Secuencia en PlantUML - VetRed Mascotas

Este documento contiene los códigos fuente listos para copiar y pegar en **PlantUML** (o en extensiones de VS Code de PlantUML/plantuml.com) para visualizar todos los flujos de interacción del sistema.

---

## 🐶 Flujo 1: Gestión de Mascotas (Búsqueda por Voz y Detalle)

Este flujo muestra cómo interactúan los componentes al buscar una mascota mediante comando de voz, seleccionarla para ver su información y finalmente cerrar la tarjeta de detalle.

```plantuml
@startuml Flujo_Mascotas
skinparam style strictuml
skinparam ResponseMessageBackgroundColor #FEFEFE
skinparam ParticipantBackgroundColor #D6EAF8
skinparam ActorBackgroundColor #D5F5E3

actor Usuario
participant "MascotasListComponent\n(app-mascotas-list)" as List
participant "SpeechRecognitionService\n(Injectable)" as Speech
participant "MascotasTabComponent\n(app-mascotas-tab)" as Tab
participant "MascotaDetailComponent\n(app-mascota-detail)" as Detail

== 1. Búsqueda por Voz ==
Usuario -> List : Clic botón 🎤
activate List
List -> Speech : iniciarReconocimiento()
activate Speech
Speech -> Speech : Inicia Web Speech API (es-ES)
Usuario -> Speech : Habla (ej: "Luna")
Speech --> List : Retorna transcripción ("Luna")
deactivate Speech
List -> List : filtroMascotas.set("Luna")
List -> List : Filtra mascotas en tiempo real
List --> Usuario : Muestra lista filtrada
deactivate List

== 2. Selección de Mascota ==
Usuario -> List : Clic en una mascota de la lista
activate List
List -> Tab : (mascotaSeleccionada) emite MascotaAfiliada
deactivate List
activate Tab
Tab -> Tab : mascotaSeleccionada.set(pet)
Note over Tab : @if (mascotaSeleccionada()) se evalúa a verdadero
Tab -> Detail : Instancia componente y pasa [mascota]="pet"
activate Detail
Detail --> Usuario : Muestra datos de mascota y panel lateral
deactivate Detail
deactivate Tab

== 3. Navegación en Detalle ==
Usuario -> Detail : Clic en tab "Vacunas"
activate Detail
Detail -> Detail : tabDetalle.set("vacunas")
Detail --> Usuario : Renderiza lista de vacunas del paciente
deactivate Detail

== 4. Cierre del Detalle ==
Usuario -> Detail : Clic en botón cerrar (✕)
activate Detail
Detail -> Tab : (cerrar) emite evento void
deactivate Detail
activate Tab
Tab -> Tab : mascotaSeleccionada.set(null)
Note over Tab : @if (mascotaSeleccionada()) se evalúa a falso\ny desmonta el componente hijo
Tab --> Usuario : Oculta panel de detalle lateral
deactivate Tab
@endum
```

---

## 🔑 Flujo 2: Validación OTP (Mascota existente en Red)

Este flujo detalla la búsqueda de una mascota registrada en VetRed, la solicitud del código OTP y la validación tanto en caso exitoso como fallido.

```plantuml
@startuml Flujo_Validacion_OTP
skinparam style strictuml
skinparam ResponseMessageBackgroundColor #FEFEFE
skinparam ParticipantBackgroundColor #FADBD8
skinparam ActorBackgroundColor #D5F5E3

actor Veterinario
participant "AfiliacionOtpComponent\n(app-afiliacion-otp)" as OTP
participant "MascotaAccessService\n(Injectable)" as Service

== 1. Búsqueda de Mascota ==
Veterinario -> OTP : Ingresa criterio (ej: MICRO-778899) y clic en "Buscar"
activate OTP
OTP -> Service : buscarMascota("MICRO-778899")
activate Service
Service --> OTP : Retorna ResultadoBusqueda (MascotaCoincidencia + PropietarioResumen)
deactivate Service
OTP -> OTP : mascota.set(), propietario.set()
OTP -> OTP : pasoActual.set('coincidencia')
OTP --> Veterinario : Muestra datos mínimos (nombre, microchip enmascarado)
deactivate OTP

== 2. Solicitud de OTP ==
Veterinario -> OTP : Clic en "Solicitar autorización por OTP"
activate OTP
OTP -> Service : enviarOtp()
activate Service
Service --> OTP : Retorna (otpDemo: "734921", vence: 10 min)
deactivate Service
OTP -> OTP : otpDemo.set("734921"), pasoActual.set('otp-enviado')
OTP --> Veterinario : Envía simulación de correo e input para OTP
deactivate OTP

== 3. Validación de OTP (Caso Exitoso) ==
Veterinario -> OTP : Ingresa OTP "734921" y clic en "Validar"
activate OTP
OTP -> Service : validarOtp("734921")
activate Service
Service --> OTP : Retorna true (Válido)
deactivate Service
OTP -> Service : obtenerInformacionCompartida()
activate Service
Service --> OTP : Retorna InformacionCompartida (vacunas, alergias, notas...)
deactivate Service
OTP -> Service : crearConsentimiento(mascotaId, propietarioId)
activate Service
Service --> OTP : Retorna ConsentimientoSimulado (activo, alcance, vencimiento)
deactivate Service
OTP -> Service : crearAuditoria("autorizado")
activate Service
Service --> OTP : Retorna AuditoriaAcceso
deactivate Service
OTP -> OTP : consentimiento.set(), informacionCompartida.set(), auditoria.set()
OTP -> OTP : pasoActual.set('autorizado')
OTP --> Veterinario : Despliega Ficha Médica Completa y datos técnicos
deactivate OTP

== Alternativa: Validación de OTP (Caso Fallido) ==
Veterinario -> OTP : Ingresa OTP incorrecto (ej: "000000") y clic en "Validar"
activate OTP
OTP -> Service : validarOtp("000000")
activate Service
Service --> OTP : Retorna false (Inválido)
deactivate Service
OTP -> Service : crearAuditoria("rechazado")
activate Service
Service --> OTP : Retorna AuditoriaAcceso
deactivate Service
OTP -> OTP : auditoria.set(), pasoActual.set('rechazado')
OTP --> Veterinario : Muestra pantalla de error/rechazo
deactivate OTP
@endum
```

---

## 📝 Flujo 3: Nueva Afiliación (Registro de Mascota Nueva)

Este diagrama modela la búsqueda de un propietario por correo y el posterior formulario de creación de una nueva mascota y cuenta de propietario en VetRed.

```plantuml
@startuml Flujo_Nueva_Afiliacion
skinparam style strictuml
skinparam ResponseMessageBackgroundColor #FEFEFE
skinparam ParticipantBackgroundColor #FCF3CF
skinparam ActorBackgroundColor #D5F5E3

actor Veterinario
participant "AfiliacionRegistroComponent\n(app-afiliacion-registro)" as Reg
participant "MascotaAccessService\n(Injectable)" as Service

== 1. Búsqueda de Propietario ==
Veterinario -> Reg : Ingresa correo y hace clic en "Buscar"
activate Reg
Reg -> Service : buscarMascota("propietario@email.com")
activate Service
Service --> Reg : Retorna ResultadoBusqueda (encontrado: false/true)
deactivate Service

alt Propietario ya registrado en la red
    Reg -> Reg : propietarioEncontrado.set(propietario)
    Reg --> Veterinario : Muestra alerta "Propietario encontrado"
else Propietario nuevo en la red
    Reg -> Reg : propietarioEncontrado.set(null)
    Reg -> Reg : Genera Token de invitación y Contraseña temporal
    Reg --> Veterinario : Muestra campos de registro de propietario nuevo
end
deactivate Reg

== 2. Completar Afiliación ==
Veterinario -> Reg : Rellena datos de la mascota y clica en "Completar Afiliación"
activate Reg
Reg -> Reg : Consolida JSON (propietario + mascota)
Reg -> Reg : console.log(data)
Reg --> Veterinario : Muestra alerta "Simulación: Registro completado con éxito"
Reg -> Reg : reiniciar() (limpia formularios)
deactivate Reg
@endum
```
