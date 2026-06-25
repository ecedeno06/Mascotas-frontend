import { Component, signal, computed, inject, effect, ElementRef, HostListener } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MascotaAccessService } from '../../../../../../core/services/mascota-access.service';
import { PropietarioResumen } from '../../../../../../core/models/access-flow.models';

@Component({
  selector: 'app-afiliacion-registro',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './afiliacion-registro.component.html',
  styleUrl: './afiliacion-registro.component.scss',
})
export class AfiliacionRegistroComponent {
  private readonly accessService = inject(MascotaAccessService);
  private readonly elementRef = inject(ElementRef);

  readonly emailBusqueda = signal('');
  readonly propietarioEncontrado = signal<PropietarioResumen | null>(null);
  readonly haBuscado = signal(false);

  // Formulario Propietario Nuevo
  readonly nombrePropietario = signal('');
  readonly telefonoPropietario = signal('');
  readonly telefonoCasaPropietario = signal('');
  readonly passwordTemporal = signal('VetRed2026!');
  readonly tokenSimulado = signal('INV-' + Math.random().toString(36).substring(2, 9).toUpperCase());

  // Formulario Mascota Nueva
  readonly nombreMascota = signal('');
  readonly especieMascota = signal<string | number>('');
  readonly razaMascota = signal('');
  readonly sexoMascota = signal('Macho');
  readonly microchipMascota = signal('');

  readonly filtroRaza = signal('');
  readonly mostrarDropdownRaza = signal(false);

  readonly todasLasEspecies = signal<{ id_especie: number; nombre_especie: string; descripcion: string }[]>([]);
  readonly todasLasRazas = signal<{ id_raza: string; id_especie: string; descripcion: string }[]>([]);

  constructor() {
    this.cargarCatalogos();

    // Resetear raza al cambiar especie
    effect(() => {
      this.especieMascota();
      this.razaMascota.set('');
      this.filtroRaza.set('');
    }, { allowSignalWrites: true });
  }

  async cargarCatalogos(): Promise<void> {
    const [especies, razas] = await Promise.all([
      this.accessService.obtenerEspecies(),
      this.accessService.obtenerRazas()
    ]);
    this.todasLasEspecies.set(especies);
    this.todasLasRazas.set(razas);
  }

  onRazaSearchInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.filtroRaza.set(val);
    this.mostrarDropdownRaza.set(true);
  }

  toggleDropdownRaza(event: Event): void {
    event.stopPropagation();
    if (this.mostrarDropdownRaza()) {
      this.mostrarDropdownRaza.set(false);
      this.filtroRaza.set(this.razaMascota());
    } else {
      this.abrirDropdownRaza();
    }
  }

  abrirDropdownRaza(): void {
    this.mostrarDropdownRaza.set(true);
    this.filtroRaza.set(this.razaMascota());
  }

  seleccionarRaza(descripcion: string): void {
    this.razaMascota.set(descripcion);
    this.filtroRaza.set(descripcion);
    this.mostrarDropdownRaza.set(false);
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event): void {
    const target = event.target as HTMLElement;
    if (target && !target.closest('.searchable-select-wrapper')) {
      this.mostrarDropdownRaza.set(false);
      this.filtroRaza.set(this.razaMascota());
    }
  }

  readonly razasFiltradas = computed(() => {
    const especieId = this.especieMascota();
    if (!especieId) {
      return [];
    }
    let list = this.todasLasRazas().filter(r => String(r.id_especie) === String(especieId));
    
    const search = this.filtroRaza().trim().toLowerCase();
    if (search && search !== this.razaMascota().toLowerCase()) {
      list = list.filter(r => r.descripcion.toLowerCase().includes(search));
    }
    return list;
  });

  readonly puedeBuscar = computed(() => {
    const email = this.emailBusqueda().trim();
    return email.length > 0 ;
  });

  readonly formularioValido = computed(() => {
    const nombreMasc = this.nombreMascota().trim();
    const razaMasc = this.razaMascota().trim();
    const petValido = nombreMasc.length > 0 && razaMasc.length > 0;

    if (this.propietarioEncontrado()) {
      return petValido;
    }

    const email = this.emailBusqueda().trim();
    const nombreProp = this.nombrePropietario().trim();
    const telProp = this.telefonoPropietario().trim();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const emailValido = emailRegex.test(email);

    return petValido &&
           nombreProp.length > 0 &&
           emailValido &&
           telProp.length > 0;
  });
  async buscarPropietario(): Promise<void> {
    if (!this.puedeBuscar()) return;

    this.haBuscado.set(true);
    try {
      const resultado = await this.accessService.buscarMascota(this.emailBusqueda());
      
      if (resultado.encontrado && resultado.coincidencias && resultado.coincidencias.length > 0) {
        this.propietarioEncontrado.set(resultado.coincidencias[0].propietario);
      } else {
        this.propietarioEncontrado.set(null);
      }
    } catch (error) {
      this.propietarioEncontrado.set(null);
      console.error(error);
    }
  }

  registrarTodo(): void {
    const data = {
      propietario: this.propietarioEncontrado() || {
        nombre: this.nombrePropietario(),
        correo: this.emailBusqueda(),
        celular: this.telefonoPropietario(),
        telefonoCasa: this.telefonoCasaPropietario(),
        password: this.passwordTemporal(),
        token: this.tokenSimulado()
      },
      mascota: {
        nombre: this.nombreMascota(),
        especie: this.especieMascota(),
        raza: this.razaMascota(),
        sexo: this.sexoMascota(),
        microchip: this.microchipMascota()
      }
    };

    console.log('Registrando:', data);
    alert('Simulación: Registro completado con éxito.');
    this.reiniciar();
  }

  reiniciar(): void {
    this.emailBusqueda.set('');
    this.propietarioEncontrado.set(null);
    this.haBuscado.set(false);
    this.nombrePropietario.set('');
    this.telefonoPropietario.set('');
    this.telefonoCasaPropietario.set('');
    this.nombreMascota.set('');
    this.especieMascota.set('');
    this.razaMascota.set('');
    this.microchipMascota.set('');
  }
}
