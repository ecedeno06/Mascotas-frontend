import { Component, signal, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ThemeService } from '../../core/services/theme.service';
import { SessionService } from '../../core/services/session.service';
import { AfiliacionFlowComponent } from './components/afiliacion-flow/afiliacion-flow.component';
import { MascotasTabComponent } from './components/mascotas-tab/mascotas-tab.component';
import { PropietariosTabComponent } from './components/propietarios-tab/propietarios-tab.component';
import { VacunasCatalogoTabComponent } from './components/vacunas-catalogo-tab/vacunas-catalogo-tab.component';
import { EspeciesRazasTabComponent } from './components/especies-razas-tab/especies-razas-tab.component';
import { PerfilTabComponent } from './components/perfil-tab/perfil-tab.component';

@Component({
  selector: 'app-acceso-mascota',
  standalone: true,
  imports: [
    MascotasTabComponent,
    AfiliacionFlowComponent,
    PropietariosTabComponent,
    VacunasCatalogoTabComponent,
    EspeciesRazasTabComponent,
    PerfilTabComponent,
  ],
  templateUrl: './acceso-mascota.component.html',
  styleUrl: './acceso-mascota.component.scss',
})
export class AccesoMascotaComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly themeService = inject(ThemeService);
  private readonly sessionService = inject(SessionService);

  readonly isDark = this.themeService.isDark;
  toggleTheme(): void { this.themeService.toggle(); }

  readonly showExpiryWarning = this.sessionService.showExpiryWarning;

  seccionActual = signal<'mascotas' | 'afiliaciones' | 'propietarios' | 'vacunas' | 'especies' | 'perfil'>('mascotas');

  ngOnInit(): void {
    const token = localStorage.getItem('vetnet_session_token');
    if (!token) {
      this.router.navigate(['/login']);
      return;
    }

    // Inicializar gestión de sesión (timers, listeners, refresh)
    this.sessionService.init();
  }

  extenderSesion(): void {
    this.sessionService.extenderSesion();
  }

  cerrarSesion(): void {
    this.sessionService.cerrarSesion();
  }
}
