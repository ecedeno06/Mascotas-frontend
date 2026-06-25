import { Routes } from '@angular/router';
import { AccesoMascotaComponent } from './pages/acceso-mascota/acceso-mascota.component';
import { LoginComponent } from './pages/login/login.component';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent,
    title: 'VetRed | Iniciar Sesión',
  },
  {
    path: 'mascotas',
    component: AccesoMascotaComponent,
    title: 'VetRed | Acceso por OTP',
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: 'login',
  },
];
