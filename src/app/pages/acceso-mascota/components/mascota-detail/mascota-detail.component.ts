import { Component, input, output, signal, computed, inject, effect } from '@angular/core';
import { DatePipe, LowerCasePipe } from '@angular/common';
import { MascotaAfiliada, VacunaCompartida } from '../../../../core/models/access-flow.models';
import { MascotaAccessService } from '../../../../core/services/mascota-access.service';
import { FormsModule } from '@angular/forms';

type TabDetalle = 'propietario' | 'datos' | 'vacunas' | 'diagnosticos' | 'notas' | 'alergias' | 'citas';

@Component({
  selector: 'app-mascota-detail',
  standalone: true,
  imports: [FormsModule, DatePipe, LowerCasePipe],
  templateUrl: './mascota-detail.component.html',
  styleUrl: './mascota-detail.component.scss',
})
export class MascotaDetailComponent {
  private readonly accessService = inject(MascotaAccessService);

  readonly vacunas = signal<VacunaCompartida[]>([]);
  readonly cargandoVacunas = signal(false);

  readonly mascota = input.required<MascotaAfiliada>();
  readonly cerrar = output<void>();

  constructor() {
    effect(() => {
      const pet = this.mascota();
      const tab = this.tabDetalle();
      if (pet && tab === 'vacunas') {
        this.cargarVacunas(pet.id);
      }
    }, { allowSignalWrites: true });
  }

  async cargarVacunas(mascotaId: string): Promise<void> {
    this.cargandoVacunas.set(true);
    try {
      const info = await this.accessService.obtenerInformacionCompartida(mascotaId);
      this.vacunas.set(info.vacunas || []);
    } catch (error) {
      console.error('Error cargando vacunas:', error);
      this.vacunas.set([]);
    } finally {
      this.cargandoVacunas.set(false);
    }
  }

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
