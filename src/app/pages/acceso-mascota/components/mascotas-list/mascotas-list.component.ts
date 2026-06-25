import { Component, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MascotaAfiliada } from '../../../../core/models/access-flow.models';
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
  readonly mascotasAfiliadas = input<MascotaAfiliada[]>([]);
  readonly mascotaSeleccionada = output<MascotaAfiliada>();
  readonly gestionarPropietarioSolicitado = output<MascotaAfiliada>();

  readonly filtroMascotas = signal('');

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
