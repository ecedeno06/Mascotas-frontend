import { Component, signal, computed, inject } from '@angular/core';
import { ThemeService } from '../../core/services/theme.service';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private readonly router = inject(Router);
  private readonly themeService = inject(ThemeService);
  private readonly apiBaseUrl = 'http://localhost:3001/api';

  readonly isDark = this.themeService.isDark;
  toggleTheme(): void { this.themeService.toggle(); }

  readonly email = signal('');
  readonly password = signal('');
  readonly otp = signal('');
  
  // Flujo de estados del inicio de sesión con 2FA
  readonly currentStep = signal<'login' | 'otp-email' | 'otp-2fa' | 'prompt-enable' | 'setup-2fa' | 'prompt-disable' | 'confirm-disable' | 'select-rol'>('login');
  
  // Señales auxiliares para enrolamiento de 2FA
  readonly qrCode = signal('');
  readonly secretKey = signal('');
  readonly confirmCode = signal('');
  readonly disableCode = signal('');
  
  // Almacenamiento temporal de sesión a la espera de confirmación de 2FA
  private readonly activeSessionData = signal<{ token: string; usuario: any; expiresIn?: number } | null>(null);

  // Roles disponibles cuando el usuario tiene más de uno
  readonly rolesDisponibles = signal<any[]>([]);
  readonly rolSeleccionado  = signal<any | null>(null);

  readonly canConfirmarRol = computed(() => this.rolSeleccionado() !== null);

  readonly idUsuario = signal('');
  readonly errorMsg = signal('');
  readonly loading = signal(false);

  readonly canSubmitLogin = computed(() => {
    const mail = this.email().trim();
    const pass = this.password().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(mail) && pass.length > 0;
  });

  readonly canSubmitOtp = computed(() => {
    const code = this.otp().trim();
    return /^\d{6}$/.test(code);
  });

  readonly canSubmitConfirm2fa = computed(() => {
    const code = this.confirmCode().trim();
    return /^\d{6}$/.test(code);
  });

  readonly canSubmitDisableCode = computed(() => {
    const code = this.disableCode().trim();
    return /^\d{6}$/.test(code);
  });

  async onSubmitLogin(): Promise<void> {
    if (!this.canSubmitLogin() || this.loading()) return;

    this.loading.set(true);
    this.errorMsg.set('');

    try {
      const response = await fetch(`${this.apiBaseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: this.email().trim(),
          password: this.password()
        })
      });

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('El servidor no respondió con JSON. Por favor, asegúrese de que el backend esté en ejecución.');
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.mensaje || 'Error al iniciar sesión');
      }

      this.idUsuario.set(data.idUsuario || (data.usuario && data.usuario.idUsuario) || '');

      if (data.requires2FA) {
        this.currentStep.set('otp-2fa');
      } else if (data.requiresRolSelection) {
        // Múltiples roles — mostrar selector
        this.rolesDisponibles.set(data.roles ?? []);
        this.currentStep.set('select-rol');
      } else {
        if (data.token) {
          this.activeSessionData.set({ token: data.token, usuario: data.usuario, expiresIn: data.expiresIn });
          this.currentStep.set('prompt-enable');
        }
      }
    } catch (error: any) {
      this.errorMsg.set(error.message || 'Error de conexión con el servidor');
    } finally {
      this.loading.set(false);
    }
  }

  async onSubmitOtp(): Promise<void> {
    if (!this.canSubmitOtp() || this.loading()) return;

    this.loading.set(true);
    this.errorMsg.set('');

    try {
      const response = await fetch(`${this.apiBaseUrl}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idUsuario: this.idUsuario(),
          otp: this.otp().trim()
        })
      });

      const data = await this.handleJsonResponse(response);

      if (data.requiresRolSelection) {
        this.idUsuario.set(data.idUsuario || this.idUsuario());
        this.rolesDisponibles.set(data.roles ?? []);
        this.currentStep.set('select-rol');
      } else if (data.success && data.token) {
        this.activeSessionData.set({ token: data.token, usuario: data.usuario, expiresIn: data.expiresIn });
        // No tiene 2FA activado. Preguntar si desea activarlo
        this.currentStep.set('prompt-enable');
      }
    } catch (error: any) {
      this.errorMsg.set(error.message || 'Código OTP inválido o expirado');
    } finally {
      this.loading.set(false);
    }
  }

  async onSubmitOtp2fa(): Promise<void> {
    if (!this.canSubmitOtp() || this.loading()) return;

    this.loading.set(true);
    this.errorMsg.set('');

    try {
      const response = await fetch(`${this.apiBaseUrl}/auth/2fa/verify-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idUsuario: this.idUsuario(),
          code: this.otp().trim()
        })
      });

      const data = await this.handleJsonResponse(response);

      if (data.requiresRolSelection) {
        // Múltiples roles — el 2FA fue correcto, ahora elegir rol
        this.idUsuario.set(data.idUsuario || this.idUsuario());
        this.rolesDisponibles.set(data.roles ?? []);
        this.currentStep.set('select-rol');
      } else if (data.success && data.token) {
        this.activeSessionData.set({ token: data.token, usuario: data.usuario, expiresIn: data.expiresIn });
        // Ya tiene 2FA activado. Preguntar si desea desactivarlo
        this.currentStep.set('prompt-disable');
      }
    } catch (error: any) {
      this.errorMsg.set(error.message || 'Código de seguridad de 2FA incorrecto');
    } finally {
      this.loading.set(false);
    }
  }

  async iniciarEnrolamiento(): Promise<void> {
    this.loading.set(true);
    this.errorMsg.set('');
    try {
      const response = await fetch(`${this.apiBaseUrl}/auth/2fa/setup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idUsuario: this.idUsuario() })
      });
      const data = await this.handleJsonResponse(response);
      this.qrCode.set(data.qrCode);
      this.secretKey.set(data.secret);
      this.currentStep.set('setup-2fa');
    } catch (error: any) {
      this.errorMsg.set(error.message || 'Error al configurar el doble factor');
    } finally {
      this.loading.set(false);
    }
  }

  async activar2FA(): Promise<void> {
    if (!this.canSubmitConfirm2fa() || this.loading()) return;

    this.loading.set(true);
    this.errorMsg.set('');

    try {
      const response = await fetch(`${this.apiBaseUrl}/auth/2fa/enable`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idUsuario: this.idUsuario(),
          secret: this.secretKey(),
          code: this.confirmCode().trim()
        })
      });

      await this.handleJsonResponse(response);

      const session = this.activeSessionData();
      if (session) {
        session.usuario.twoFactorEnabled = true;
        this.finalizarYGuardarSesion(session.token, session.usuario, session.expiresIn);
      }
    } catch (error: any) {
      this.errorMsg.set(error.message || 'Código incorrecto. Verifique e intente de nuevo.');
    } finally {
      this.loading.set(false);
    }
  }

  confirmarDesactivacion(): void {
    this.errorMsg.set('');
    this.disableCode.set('');
    this.currentStep.set('confirm-disable');
  }

  async desactivar2FA(): Promise<void> {
    if (!this.canSubmitDisableCode() || this.loading()) return;

    this.loading.set(true);
    this.errorMsg.set('');

    try {
      const response = await fetch(`${this.apiBaseUrl}/auth/2fa/disable`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idUsuario: this.idUsuario(),
          code: this.disableCode().trim()
        })
      });

      await this.handleJsonResponse(response);

      const session = this.activeSessionData();
      if (session) {
        session.usuario.twoFactorEnabled = false;
        this.finalizarYGuardarSesion(session.token, session.usuario, session.expiresIn);
      }
    } catch (error: any) {
      this.errorMsg.set(error.message || 'Código incorrecto. No se desactivó el doble factor.');
    } finally {
      this.loading.set(false);
    }
  }

  omitirAccion2fa(): void {
    const session = this.activeSessionData();
    if (session) {
      this.finalizarYGuardarSesion(session.token, session.usuario, session.expiresIn);
    }
  }

  private finalizarYGuardarSesion(token: string, usuario: any, expiresIn?: number): void {
    localStorage.setItem('vetnet_session_token', token);
    localStorage.setItem('vetnet_session_user', JSON.stringify(usuario));
    if (expiresIn) {
      localStorage.setItem('vetnet_session_expires_in', String(expiresIn));
      localStorage.setItem('vetnet_session_expires_at', String(Date.now() + expiresIn));
    }
    this.router.navigate(['/mascotas']);
  }

  private async handleJsonResponse(response: Response): Promise<any> {
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('El servidor no respondió con JSON válido.');
    }
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.mensaje || 'Error en el servidor');
    }
    return data;
  }

  regresar(): void {
    this.currentStep.set('login');
    this.otp.set('');
    this.confirmCode.set('');
    this.disableCode.set('');
    this.errorMsg.set('');
    this.rolesDisponibles.set([]);
    this.rolSeleccionado.set(null);
    this.activeSessionData.set(null);
  }

  /** Confirma el rol seleccionado y crea la sesión en el backend */
  async confirmarRol(): Promise<void> {
    const rol = this.rolSeleccionado();
    if (!rol || this.loading()) return;

    this.loading.set(true);
    this.errorMsg.set('');
    try {
      const response = await fetch(`${this.apiBaseUrl}/auth/select-rol`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idUsuario: this.idUsuario(),
          idRol: rol.idRol,
          idVeterinaria: rol.idVeterinaria
        })
      });
      const data = await this.handleJsonResponse(response);
      if (data.success && data.token) {
        this.activeSessionData.set({ token: data.token, usuario: data.usuario, expiresIn: data.expiresIn });
        this.rolesDisponibles.set([]);
        this.rolSeleccionado.set(null);
        // Ir al flujo de 2FA prompt (siguiente paso normal)
        if (data.usuario && data.usuario.twoFactorEnabled) {
          this.currentStep.set('prompt-disable');
        } else {
          this.currentStep.set('prompt-enable');
        }
      }
    } catch (error: any) {
      this.errorMsg.set(error.message || 'Error al seleccionar el rol');
    } finally {
      this.loading.set(false);
    }
  }
}
