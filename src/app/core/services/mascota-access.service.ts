import { Injectable } from '@angular/core';
import {
  AuditoriaAcceso,
  ConsentimientoSimulado,
  InformacionCompartida,
  MascotaCoincidencia,
  PropietarioResumen,
  ResultadoBusqueda,
  MascotaAfiliada,
} from '../models/access-flow.models';

@Injectable({ providedIn: 'root' })
export class MascotaAccessService {
  private readonly otpValido = '734921';

  readonly veterinariaSolicitante = 'VetSalud Panamá';
  readonly usuarioSolicitante = 'Dra. Ana Martínez';

  private readonly apiBaseUrl = 'http://localhost:3001/api';

  private getHeaders(): Record<string, string> {
    const token = localStorage.getItem('vetnet_session_token');
    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  async obtenerMascotasVeterinaria(idveterinaria: string): Promise<MascotaAfiliada[]> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/veterinaria-mascotas/${idveterinaria}`, {
        headers: this.getHeaders()
      });
      if (!response.ok) {
        throw new Error('Error al consultar las mascotas de la veterinaria.');
      }
      return await response.json();
    } catch (error) {
      console.error('Error en obtenerMascotasVeterinaria:', error);
      return [];
    }
  }

  async obtenerMascotasPropietario(): Promise<MascotaAfiliada[]> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/propietario-mascotas`, {
        headers: this.getHeaders()
      });
      if (!response.ok) {
        throw new Error('Error al consultar las mascotas del propietario.');
      }
      return await response.json();
    } catch (error) {
      console.error('Error en obtenerMascotasPropietario:', error);
      return [];
    }
  }

  async buscarMascota(criterio: string, idveterinaria: string = '1'): Promise<ResultadoBusqueda> {
    const normalizado = criterio.trim();

    if (!normalizado) {
      return { encontrado: false };
    }

    try {
      const response = await fetch(`${this.apiBaseUrl}/acceso-mascota/buscar?criterio=${encodeURIComponent(normalizado)}&idveterinaria=${idveterinaria}`, {
        headers: this.getHeaders()
      });
      if (!response.ok) {
        return { encontrado: false };
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching search from backend:', error);
      return { encontrado: false };
    }
  }

  enviarOtp(): { enviado: boolean; otpDemo: string; venceEnMinutos: number } {
    return {
      enviado: true,
      otpDemo: this.otpValido,
      venceEnMinutos: 10,
    };
  }

  validarOtp(otp: string): boolean {
    return otp.trim() === this.otpValido;
  }

  async obtenerRazas(): Promise<{ id_raza: string; id_especie: string; descripcion: string }[]> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/catalogo-razas`, {
        headers: this.getHeaders()
      });
      if (!response.ok) {
        throw new Error('Error al consultar el catálogo de razas.');
      }
      return await response.json();
    } catch (error) {
      console.error('Error en obtenerRazas:', error);
      return [];
    }
  }

  async obtenerEspecies(): Promise<{ id_especie: number; nombre_especie: string; descripcion: string }[]> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/catalogo-especies`, {
        headers: this.getHeaders()
      });
      if (!response.ok) {
        throw new Error('Error al consultar el catálogo de especies.');
      }
      return await response.json();
    } catch (error) {
      console.error('Error en obtenerEspecies:', error);
      return [];
    }
  }

  async obtenerInformacionCompartida(mascotaId: string, idveterinaria: string = '1'): Promise<InformacionCompartida> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/acceso-mascota/${mascotaId}/informacion-compartida?idveterinaria=${idveterinaria}`, {
        headers: this.getHeaders()
      });
      if (!response.ok) {
        throw new Error('Error al consultar los datos clínicos en el servidor.');
      }
      return await response.json();
    } catch (error) {
      console.error('Error en obtenerInformacionCompartida:', error);
      return {
        vacunas:  [
          {
            nombre: 'No se pudieron cargar Vacunas',
            fechaAplicacion: '',
            proximaDosis: '',
            lote: ''
          }
        ],
        alergias: ['No se pudieron cargar'],
        condiciones: ['No se pudieron cargar'],
        medicacion: ['No se pudieron cargar'],
        resumenClinico: 'Error cargando datos del servidor.',
        documentos: []
      };
    }
  }

  crearConsentimiento(mascotaId: string, propietarioId: string): ConsentimientoSimulado {
    return {
      id: 'cons_001',
      mascotaId,
      propietarioId,
      veterinariaSolicitanteId: 'vet_B',
      metodoAutorizacion: 'OTP_EMAIL',
      alcance: [
        'datos_basicos_mascota',
        'datos_contacto_propietario',
        'vacunas',
        'alergias',
        'condiciones_importantes',
        'medicacion_activa',
        'resumen_clinico',
        'documentos_compartibles',
      ],
      fechaAutorizacion: new Date().toISOString(),
      fechaExpiracion: this.sumarMeses(6).toISOString(),
      estado: 'activo',
    };
  }

  crearAuditoria(resultado: 'autorizado' | 'rechazado'): AuditoriaAcceso {
    return {
      id: 'audit_001',
      usuario: this.usuarioSolicitante,
      veterinaria: this.veterinariaSolicitante,
      accion: resultado === 'autorizado' ? 'ver_resumen_clinico' : 'validar_otp',
      motivo: 'consentimiento_otp_email',
      fecha: new Date().toLocaleString('es-PA'),
      resultado,
    };
  }

  private sumarMeses(meses: number): Date {
    const fecha = new Date();
    fecha.setMonth(fecha.getMonth() + meses);
    return fecha;
  }
}
