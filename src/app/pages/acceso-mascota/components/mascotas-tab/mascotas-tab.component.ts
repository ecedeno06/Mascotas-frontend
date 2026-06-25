import { Component, signal, computed, inject, OnInit } from '@angular/core';
import { MascotaAfiliada } from '../../../../core/models/access-flow.models';
import { MascotaDetailComponent } from '../mascota-detail/mascota-detail.component';
import { MascotasListComponent } from '../mascotas-list/mascotas-list.component';
import { MascotaAccessService } from '../../../../core/services/mascota-access.service';

@Component({
  selector: 'app-mascotas-tab',
  standalone: true,
  imports: [MascotasListComponent, MascotaDetailComponent],
  templateUrl: './mascotas-tab.component.html',
  styleUrl: './mascotas-tab.component.scss',
})
export class MascotasTabComponent implements OnInit {
  private readonly accessService = inject(MascotaAccessService);

  readonly mascotasAfiliadas = signal<MascotaAfiliada[]>([]);
  readonly totalMascotas = computed(() => this.mascotasAfiliadas().length);
  readonly mascotaSeleccionada = signal<MascotaAfiliada | null>(null);
  readonly mostrarRegistro = signal(false);

  async ngOnInit(): Promise<void> {
    let idveterinaria = '1';
    let esPropietario = false;
    try {
      const userStr = localStorage.getItem('vetnet_session_user');
      if (userStr) {
        const user = JSON.parse(userStr);
        const activeRol = user.rolActivo?.rol;
        esPropietario = activeRol === 'propietario';
        if (user.rolActivo?.idVeterinaria) {
          idveterinaria = user.rolActivo.idVeterinaria;
        } else if (user.idveterinaria) {
          idveterinaria = user.idveterinaria;
        }
      }
    } catch (e) {
      console.error('Error al parsear el usuario de la sesión:', e);
    }

    let mascotas: MascotaAfiliada[] = [];
    if (esPropietario) {
      mascotas = await this.accessService.obtenerMascotasPropietario();
    } else {
      mascotas = await this.accessService.obtenerMascotasVeterinaria(idveterinaria);
    }

    this.mascotasAfiliadas.set(mascotas);
    if (mascotas.length > 0) {
      this.mascotaSeleccionada.set(mascotas[0]);
    }
  }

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
