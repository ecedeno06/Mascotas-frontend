import { Component, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-perfil-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './perfil-tab.component.html',
  styleUrl: './perfil-tab.component.scss'
})
export class PerfilTabComponent implements OnInit {
  private readonly apiBaseUrl = 'http://localhost:3001/api';

  // Perfil del usuario
  readonly idUsuario = signal('');
  readonly email = signal('');
  readonly nombre = signal('');
  readonly direccionList = signal<Array<{ tipo: string; detalle: string }>>([]);
  readonly telefonosList = signal<Array<{ tipo: string; numero: string }>>([]);

  // Estados generales
  readonly loading = signal(false);
  readonly successMsg = signal('');
  readonly errorMsg = signal('');

  // Doble Factor (2FA)
  readonly twoFactorEnabled = signal(false);
  readonly showQrSetup = signal(false);
  readonly showOtpDisable = signal(false);

  // Activación 2FA (TOTP)
  readonly qrCode = signal('');
  readonly secretKey = signal('');
  readonly confirmCode = signal('');

  // Desactivación 2FA
  readonly disableCode = signal('');

  // Cambio de contraseña
  readonly passwordActual = signal('');
  readonly nuevoPassword = signal('');
  readonly confirmarPassword = signal('');
  readonly passwordSuccessMsg = signal('');
  readonly passwordErrorMsg = signal('');
  readonly passwordLoading = signal(false);

  // Computeds
  readonly canSavePerfil = computed(() => this.nombre().trim().length > 0);
  readonly canSubmitConfirm2fa = computed(() => /^\d{6}$/.test(this.confirmCode().trim()));
  readonly canSubmitDisable2fa = computed(() => /^\d{6}$/.test(this.disableCode().trim()));
  readonly canChangePassword = computed(() => {
    const act = this.passwordActual().trim();
    const newP = this.nuevoPassword().trim();
    const conf = this.confirmarPassword().trim();
    return act.length > 0 && newP.length > 0 && conf.length > 0 && newP === conf;
  });

  ngOnInit(): void {
    this.cargarPerfil();
  }

  private getHeaders(): Record<string, string> {
    const token = localStorage.getItem('vetnet_session_token');
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  async cargarPerfil(): Promise<void> {
    this.loading.set(true);
    this.errorMsg.set('');
    try {
      const response = await fetch(`${this.apiBaseUrl}/usuarios/perfil`, {
        headers: this.getHeaders()
      });

      if (!response.ok) {
        throw new Error('Error al cargar la información del perfil.');
      }

      const data = await response.json();
      this.idUsuario.set(data.idUsuario || '');
      this.email.set(data.email || '');
      this.nombre.set(data.nombre || '');
      this.twoFactorEnabled.set(!!data.two_factor_enabled);

      // Parsear dirección del objeto/arreglo JSON
      if (data.direccion) {
        let rawDir = data.direccion;
        if (typeof rawDir === 'string') {
          try { rawDir = JSON.parse(rawDir); } catch {}
        }
        
        if (Array.isArray(rawDir)) {
          const list = rawDir.map(item => {
            if (item && typeof item === 'object') {
              const keys = Object.keys(item);
              if (keys.length > 0) {
                const tipo = keys[0];
                return { tipo, detalle: String(item[tipo] || '') };
              }
            }
            return null;
          }).filter((item): item is { tipo: string; detalle: string } => item !== null && item.detalle.trim() !== '');
          this.direccionList.set(list);
        } else if (rawDir && typeof rawDir === 'object') {
          const list = Object.keys(rawDir).map(key => ({
            tipo: key,
            detalle: String((rawDir as any)[key] || '')
          })).filter(item => item.detalle.trim() !== '');
          this.direccionList.set(list);
        } else {
          this.direccionList.set([]);
        }
      } else {
        this.direccionList.set([]);
      }

      // Parsear todos los teléfonos del objeto/arreglo JSON
      if (data.telefonos) {
        let rawTel = data.telefonos;
        if (typeof rawTel === 'string') {
          try { rawTel = JSON.parse(rawTel); } catch {}
        }
        
        if (Array.isArray(rawTel)) {
          const list = rawTel.map(item => {
            if (item && typeof item === 'object') {
              const keys = Object.keys(item);
              if (keys.length > 0) {
                const tipo = keys[0];
                return { tipo, numero: String(item[tipo] || '') };
              }
            }
            return null;
          }).filter((item): item is { tipo: string; numero: string } => item !== null && item.numero.trim() !== '');
          this.telefonosList.set(list);
        } else if (rawTel && typeof rawTel === 'object') {
          const list = Object.keys(rawTel).map(key => ({
            tipo: key,
            numero: String((rawTel as any)[key] || '')
          })).filter(item => item.numero.trim() !== '');
          this.telefonosList.set(list);
        } else {
          this.telefonosList.set([]);
        }
      } else {
        this.telefonosList.set([]);
      }
    } catch (e: any) {
      this.errorMsg.set(e.message || 'Error al conectar con el servidor.');
    } finally {
      this.loading.set(false);
    }
  }

  agregarTelefono(): void {
    this.telefonosList.update(list => [...list, { tipo: 'celular', numero: '' }]);
  }

  eliminarTelefono(index: number): void {
    this.telefonosList.update(list => list.filter((_, i) => i !== index));
  }

  agregarDireccion(): void {
    this.direccionList.update(list => [...list, { tipo: 'casa', detalle: '' }]);
  }

  eliminarDireccion(index: number): void {
    this.direccionList.update(list => list.filter((_, i) => i !== index));
  }

  async guardarPerfil(): Promise<void> {
    if (!this.canSavePerfil() || this.loading()) return;

    this.loading.set(true);
    this.errorMsg.set('');
    this.successMsg.set('');

    try {
      // Re-formatear al formato de arreglo de objetos JSON de la BD: [ { [tipo]: numero } ]
      const formattedTelefonos = this.telefonosList()
        .filter(item => item.numero.trim() !== '')
        .map(item => ({ [item.tipo.toLowerCase().trim()]: item.numero.trim() }));

      // Re-formatear al formato de arreglo de objetos JSON de la BD: [ { [tipo]: detalle } ]
      const formattedDireccion = this.direccionList()
        .filter(item => item.detalle.trim() !== '')
        .map(item => ({ [item.tipo.toLowerCase().trim()]: item.detalle.trim() }));

      const response = await fetch(`${this.apiBaseUrl}/usuarios/perfil`, {
        method: 'PUT',
        headers: this.getHeaders(),
        body: JSON.stringify({
          nombre: this.nombre().trim(),
          direccion: formattedDireccion,
          telefonos: formattedTelefonos
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.mensaje || 'Error al guardar el perfil.');
      }

      this.successMsg.set('¡Perfil actualizado correctamente!');

      // Actualizar localStorage para mantener sincronizado el estado del usuario
      const userStr = localStorage.getItem('vetnet_session_user');
      if (userStr) {
        const user = JSON.parse(userStr);
        user.nombre = data.usuario.nombre;
        user.direccion = data.usuario.direccion;
        user.telefonos = data.usuario.telefonos;
        localStorage.setItem('vetnet_session_user', JSON.stringify(user));
      }
    } catch (e: any) {
      this.errorMsg.set(e.message || 'Error al guardar.');
    } finally {
      this.loading.set(false);
    }
  }

  // --- FLUJO DE ACTIVACIÓN 2FA ---

  async iniciarEnrolamiento(): Promise<void> {
    this.loading.set(true);
    this.errorMsg.set('');
    this.successMsg.set('');
    try {
      const response = await fetch(`${this.apiBaseUrl}/auth/2fa/setup`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({ idUsuario: this.idUsuario() })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.mensaje || 'Error al iniciar configuración de 2FA.');
      }

      const data = await response.json();
      this.qrCode.set(data.qrCode);
      this.secretKey.set(data.secret);
      this.confirmCode.set('');
      this.showQrSetup.set(true);
    } catch (e: any) {
      this.errorMsg.set(e.message || 'Error al configurar el doble factor.');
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
        headers: this.getHeaders(),
        body: JSON.stringify({
          idUsuario: this.idUsuario(),
          secret: this.secretKey(),
          code: this.confirmCode().trim()
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.mensaje || 'Código incorrecto. Intente de nuevo.');
      }

      this.twoFactorEnabled.set(true);
      this.showQrSetup.set(false);
      this.successMsg.set('¡Doble factor (2FA) activado con éxito!');

      // Actualizar localStorage
      const userStr = localStorage.getItem('vetnet_session_user');
      if (userStr) {
        const user = JSON.parse(userStr);
        user.twoFactorEnabled = true;
        localStorage.setItem('vetnet_session_user', JSON.stringify(user));
      }
    } catch (e: any) {
      this.errorMsg.set(e.message || 'Error al activar el 2FA.');
    } finally {
      this.loading.set(false);
    }
  }

  cancelarActivacion(): void {
    this.showQrSetup.set(false);
    this.qrCode.set('');
    this.secretKey.set('');
    this.confirmCode.set('');
    this.errorMsg.set('');
  }

  // --- FLUJO DE DESACTIVACIÓN 2FA ---

  iniciarDesactivacion(): void {
    this.errorMsg.set('');
    this.successMsg.set('');
    this.disableCode.set('');
    this.showOtpDisable.set(true);
  }

  async desactivar2FA(): Promise<void> {
    if (!this.canSubmitDisable2fa() || this.loading()) return;

    this.loading.set(true);
    this.errorMsg.set('');

    try {
      const response = await fetch(`${this.apiBaseUrl}/auth/2fa/disable`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({
          idUsuario: this.idUsuario(),
          code: this.disableCode().trim()
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.mensaje || 'Código OTP incorrecto. No se desactivó.');
      }

      this.twoFactorEnabled.set(false);
      this.showOtpDisable.set(false);
      this.successMsg.set('Doble factor (2FA) desactivado correctamente.');

      // Actualizar localStorage
      const userStr = localStorage.getItem('vetnet_session_user');
      if (userStr) {
        const user = JSON.parse(userStr);
        user.twoFactorEnabled = false;
        localStorage.setItem('vetnet_session_user', JSON.stringify(user));
      }
    } catch (e: any) {
      this.errorMsg.set(e.message || 'Error al desactivar el 2FA.');
    } finally {
      this.loading.set(false);
    }
  }

  cancelarDesactivacion(): void {
    this.showOtpDisable.set(false);
    this.disableCode.set('');
    this.errorMsg.set('');
  }

  async cambiarPassword(): Promise<void> {
    if (!this.canChangePassword() || this.passwordLoading()) return;

    this.passwordLoading.set(true);
    this.passwordErrorMsg.set('');
    this.passwordSuccessMsg.set('');

    try {
      const response = await fetch(`${this.apiBaseUrl}/usuarios/cambiar-password`, {
        method: 'PUT',
        headers: this.getHeaders(),
        body: JSON.stringify({
          passwordActual: this.passwordActual().trim(),
          nuevoPassword: this.nuevoPassword().trim()
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.mensaje || 'Error al cambiar la contraseña.');
      }

      this.passwordSuccessMsg.set('¡Contraseña cambiada con éxito!');
      
      // Limpiar campos de contraseña
      this.passwordActual.set('');
      this.nuevoPassword.set('');
      this.confirmarPassword.set('');
    } catch (e: any) {
      this.passwordErrorMsg.set(e.message || 'Error al cambiar la contraseña.');
    } finally {
      this.passwordLoading.set(false);
    }
  }

  cancelarCambioPassword(): void {
    this.passwordActual.set('');
    this.nuevoPassword.set('');
    this.confirmarPassword.set('');
    this.passwordErrorMsg.set('');
    this.passwordSuccessMsg.set('');
  }
}
