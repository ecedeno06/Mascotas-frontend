export type PasoFlujo =
  | 'busqueda'
  | 'coincidencia'
  | 'otp-enviado'
  | 'autorizado'
  | 'rechazado';

export interface MascotaCoincidencia {
  id: string;
  nombre: string;
  especie: string;
  raza: string;
  sexo: string;
  microchip: string;
  microchipMasked: string;
  yaRegistrada?: boolean;
}

export interface PropietarioResumen {
  id: string;
  nombre: string;
  correo: string;
  correoMasked: string;
  telefono: string;
  telefonoMasked: string;
}

export interface VacunaCompartida {
  nombre: string;
  fechaAplicacion: string;
  proximaDosis: string;
  lote?: string;
}

export interface InformacionCompartida {
  vacunas: VacunaCompartida[];
  alergias: string[];
  condiciones: string[];
  medicacion: string[];
  resumenClinico: string;
  documentos: string[];
}

export interface ConsentimientoSimulado {
  id: string;
  mascotaId: string;
  propietarioId: string;
  veterinariaSolicitanteId: string;
  metodoAutorizacion: 'OTP_EMAIL';
  alcance: string[];
  fechaAutorizacion: string;
  fechaExpiracion: string;
  estado: 'activo';
}

export interface AuditoriaAcceso {
  id: string;
  usuario: string;
  veterinaria: string;
  accion: string;
  motivo: string;
  fecha: string;
  resultado: string;
}

export interface ResultadoBusqueda {
  encontrado: boolean;
  coincidencias?: {
    mascota: MascotaCoincidencia;
    propietario: PropietarioResumen;
  }[];
}

export interface MascotaAfiliada {
  id: string;
  nombre: string;
  especie: string;
  raza: string;
  propietario: string;
  microchip: string;
  estado: 'Origen' | 'Afiliada';
  fechaAfiliacion: string;
  codigo_qr: string
}
