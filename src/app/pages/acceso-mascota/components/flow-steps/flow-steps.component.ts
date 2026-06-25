import { Component, input } from '@angular/core';
import { PasoFlujo } from '../../../../core/models/access-flow.models';

@Component({
  selector: 'app-flow-steps',
  standalone: true,
  templateUrl: './flow-steps.component.html',
  styleUrl: './flow-steps.component.scss',
})
export class FlowStepsComponent {
  readonly pasoActual = input.required<PasoFlujo>();

  readonly pasos: ReadonlyArray<{
    id: PasoFlujo;
    numero: number;
    label: string;
  }> = [
    { id: 'busqueda', numero: 1, label: 'Buscar' },
    { id: 'coincidencia', numero: 2, label: 'Coincidencia' },
    { id: 'otp-enviado', numero: 3, label: 'OTP' },
    { id: 'autorizado', numero: 4, label: 'Acceso' },
  ];
}
