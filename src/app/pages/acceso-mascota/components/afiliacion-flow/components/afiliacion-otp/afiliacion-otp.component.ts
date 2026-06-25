
import { JsonPipe, DatePipe, LowerCasePipe } from '@angular/common';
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
  imports: [FormsModule, JsonPipe, FlowStepsComponent, DatePipe, LowerCasePipe],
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
  readonly coincidencias = signal<{ mascota: MascotaCoincidencia; propietario: PropietarioResumen }[]>([]);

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

  async buscarMascota(): Promise<void> {
    this.mensajeBusqueda.set('Buscando...');
    try {
      const resultado = await this.accessService.buscarMascota(this.criterioBusqueda());

      if (!resultado.encontrado || !resultado.coincidencias || resultado.coincidencias.length === 0) {
        this.mensajeBusqueda.set(
          'No se encontró una coincidencia. Pruebe con el nombre de la mascota, su microchip o el correo del propietario.'
        );
        this.coincidencias.set([]);
        return;
      }

      this.coincidencias.set(resultado.coincidencias);
      this.mensajeBusqueda.set('');

      // Si hay exactamente una coincidencia, la seleccionamos automáticamente
      if (resultado.coincidencias.length === 1) {
        this.seleccionarMascotaCoincidencia(resultado.coincidencias[0]);
      } else {
        // Si hay múltiples, nos quedamos en el paso coincidencia para listarlas
        this.mascota.set(null);
        this.propietario.set(null);
        this.pasoActual.set('coincidencia');
      }
    } catch (error) {
      this.mensajeBusqueda.set('Error de conexión con el servidor.');
      console.error(error);
    }
  }

  seleccionarMascotaCoincidencia(coincidencia: { mascota: MascotaCoincidencia; propietario: PropietarioResumen }): void {
    this.mascota.set(coincidencia.mascota);
    this.propietario.set(coincidencia.propietario);
    this.pasoActual.set('coincidencia');
  }

  solicitarOtp(): void {
    const respuesta = this.accessService.enviarOtp();

    this.otpDemo.set(respuesta.otpDemo);
    this.otpIngresado.set('');
    this.pasoActual.set('otp-enviado');
  }

  async validarOtp(): Promise<void> {
    const valido = this.accessService.validarOtp(this.otpIngresado());

    if (!valido) {
      this.auditoria.set(this.accessService.crearAuditoria('rechazado'));
      this.pasoActual.set('rechazado');
      return;
    }

    const mascota = this.mascota();
    const propietario = this.propietario();
    if (!mascota || !propietario) {
      this.reiniciarFlujo(true); // mantiene el mensaje
      this.mensajeBusqueda.set(
        'Error de sesión: no se encontraron los datos de la mascota. Por favor, inicia el flujo nuevamente.'
      );
      return;
    }
    
    try {
      // Obtener la información compartida real del backend antes de pasar a "autorizado"
      const infoReal = await this.accessService.obtenerInformacionCompartida(mascota.id);
      this.informacionCompartida.set(infoReal);

      this.consentimiento.set(
        this.accessService.crearConsentimiento(mascota.id, propietario.id)
      );
      this.auditoria.set(this.accessService.crearAuditoria('autorizado'));
      this.pasoActual.set('autorizado');
    } catch (error) {
      console.error(error);
      this.mensajeBusqueda.set('Error cargando la información clínica de la mascota.');
    }
  }

  intentarNuevamente(): void {
    this.otpIngresado.set('');
    this.pasoActual.set('otp-enviado');
  }

  reiniciarFlujo(mantenerMensaje = false): void {
    this.pasoActual.set('busqueda');
    this.criterioBusqueda.set('');
    this.otpIngresado.set('');
    if (!mantenerMensaje) this.mensajeBusqueda.set('');  // ← solo limpia si no hay error
    this.mascota.set(null);
    this.propietario.set(null);
    this.informacionCompartida.set(null);
    this.consentimiento.set(null);
    this.auditoria.set(null);
    this.otpDemo.set('');
    this.coincidencias.set([]);
  }

  
}


