import { Injectable, signal, inject, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class SessionService implements OnDestroy {
  private readonly router = inject(Router);
  private readonly apiBaseUrl = 'http://localhost:3001/api';

  // Tiempos en milisegundos (se cargan desde el backend, con valores por defecto de fallback)
  private inactivityLimit = 15 * 60 * 1000;       // 15 minutos
  private warningBefore = 2 * 60 * 1000;           // Mostrar aviso 2 min antes
  private refreshInterval = 10 * 60 * 1000;        // Refresh cada 10 min

  /** Signal que indica si se debe mostrar el modal de advertencia */
  readonly showExpiryWarning = signal(false);

  private inactivityTimer: ReturnType<typeof setTimeout> | null = null;
  private warningTimer: ReturnType<typeof setTimeout> | null = null;
  private refreshTimer: ReturnType<typeof setInterval> | null = null;

  private readonly activityEvents = ['click', 'mousemove', 'keydown', 'scroll', 'touchstart'];
  private boundResetTimer = this.resetInactivityTimer.bind(this);
  private initialized = false;

  /** Cargar configuración de sesión desde las variables de entorno del backend */
  private async loadConfig(): Promise<void> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/auth/session-config`);
      if (response.ok) {
        const config = await response.json();
        this.inactivityLimit = config.inactivityLimitMs;
        this.warningBefore = config.warningBeforeMs;
        this.refreshInterval = config.refreshIntervalMs;
      }
    } catch (e) {
      console.error('Error al cargar la configuración de sesión del backend:', e);
    }
  }

  /** Inicializar los listeners y timers. Llamar al entrar al dashboard. */
  async init(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;

    // Cargar la configuración dinámica desde el backend (.env)
    await this.loadConfig();

    // Escuchar actividad del usuario
    this.activityEvents.forEach(event =>
      document.addEventListener(event, this.boundResetTimer, { passive: true })
    );

    // Iniciar timer de inactividad
    this.resetInactivityTimer();

    // Iniciar refresh periódico
    this.refreshTimer = setInterval(() => this.refreshSession(), this.refreshInterval);
  }

  /** Limpiar todos los listeners y timers */
  ngOnDestroy(): void {
    this.cleanup();
  }

  private cleanup(): void {
    this.activityEvents.forEach(event =>
      document.removeEventListener(event, this.boundResetTimer)
    );

    if (this.inactivityTimer) clearTimeout(this.inactivityTimer);
    if (this.warningTimer) clearTimeout(this.warningTimer);
    if (this.refreshTimer) clearInterval(this.refreshTimer);

    this.initialized = false;
  }

  /** Resetea el timer de inactividad cada vez que el usuario interactúa */
  private resetInactivityTimer(): void {
    // Si el warning estaba visible y el usuario interactúa, ocultarlo
    if (this.showExpiryWarning()) {
      this.showExpiryWarning.set(false);
    }

    // Limpiar timers anteriores
    if (this.warningTimer) clearTimeout(this.warningTimer);
    if (this.inactivityTimer) clearTimeout(this.inactivityTimer);

    // Timer para mostrar advertencia (13 min)
    this.warningTimer = setTimeout(() => {
      this.showExpiryWarning.set(true);
    }, this.inactivityLimit - this.warningBefore);

    // Timer para cerrar sesión (15 min)
    this.inactivityTimer = setTimeout(() => {
      this.cerrarSesion();
    }, this.inactivityLimit);
  }

  /** Extender sesión manualmente (botón "Continuar trabajando") */
  extenderSesion(): void {
    this.showExpiryWarning.set(false);
    this.resetInactivityTimer();
    this.refreshSession();
  }

  /** Cerrar sesión: llamar al backend, limpiar y redirigir */
  async cerrarSesion(): Promise<void> {
    const token = localStorage.getItem('vetnet_session_token');

    if (token) {
      try {
        await fetch(`${this.apiBaseUrl}/auth/logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });
      } catch (e) {
        // Si falla el logout en servidor, igualmente limpiamos localmente
        console.error('Error al cerrar sesión en servidor:', e);
      }
    }

    this.cleanup();
    localStorage.removeItem('vetnet_session_token');
    localStorage.removeItem('vetnet_session_user');
    this.router.navigate(['/login']);
  }

  /** Renovar sesión en el servidor */
  private async refreshSession(): Promise<void> {
    const token = localStorage.getItem('vetnet_session_token');
    if (!token) return;

    try {
      const response = await fetch(`${this.apiBaseUrl}/auth/refresh-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        // Token expirado en servidor
        this.cerrarSesion();
      }
    } catch (e) {
      console.error('Error al renovar sesión:', e);
    }
  }

  /** Helper: obtener el token actual */
  getToken(): string | null {
    return localStorage.getItem('vetnet_session_token');
  }

  /** Helper: obtener headers con Authorization para fetch */
  getAuthHeaders(): Record<string, string> {
    const token = this.getToken();
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }
}
