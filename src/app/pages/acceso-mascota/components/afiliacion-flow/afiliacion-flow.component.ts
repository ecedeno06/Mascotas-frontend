import { Component, signal } from '@angular/core';
import { AfiliacionOtpComponent } from './components/afiliacion-otp/afiliacion-otp.component';
import { AfiliacionRegistroComponent } from './components/afiliacion-registro/afiliacion-registro.component';

@Component({
  selector: 'app-afiliacion-flow',
  standalone: true,
  imports: [AfiliacionOtpComponent, AfiliacionRegistroComponent],
  templateUrl: './afiliacion-flow.component.html',
  styleUrl: './afiliacion-flow.component.scss',
})
export class AfiliacionFlowComponent {
  subTabActual = signal<'otp' | 'registro'>('otp');
}
