import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ReservaService, Reserva } from '../../services/reserva.service';
import { DestinoService, Destino } from '../../services/destino.service';

@Component({
  selector: 'app-reserva-form',
  templateUrl: './reserva-form.component.html',
  styleUrls: ['./reserva-form.component.css'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule]
})
export class ReservaFormComponent implements OnInit {
  form: FormGroup;
  reservaId: number | null = null;
  destinos: Destino[] = [];
  cargando = false;
  error = '';
  titulo = 'Crear Nueva Reserva';

  constructor(
    private fb: FormBuilder,
    private reservaService: ReservaService,
    private destinoService: DestinoService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.fb.group({
      nombreCliente: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      telefonoContacto: ['', [Validators.required]],
      destinoId: ['', Validators.required],
      fechaSalida: ['', Validators.required],
      cantidadPersonas: ['', [Validators.required, Validators.min(1)]],
      montoPago: ['', [Validators.required, Validators.min(0)]],
      estado: ['Pendiente'],
      comentarios: ['']
    });
  }

  ngOnInit(): void {
    this.cargarDestinos();
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.reservaId = params['id'];
        this.titulo = 'Editar Reserva';
        if (this.reservaId) {
          this.cargarReserva(this.reservaId);
        }
      }
    });
  }

  cargarDestinos(): void {
    this.destinoService.obtenerDestinos().subscribe({
      next: (data) => {
        this.destinos = data;
      },
      error: (err) => {
        this.error = 'Error al cargar destinos';
      }
    });
  }

  cargarReserva(id: number): void {
    this.cargando = true;
    this.reservaService.obtenerReservaPorId(id).subscribe({
      next: (reserva) => {
        this.form.patchValue(reserva);
        this.cargando = false;
      },
      error: (err) => {
        this.error = 'Error al cargar la reserva';
        this.cargando = false;
      }
    });
  }

  guardar(): void {
    if (this.form.invalid) {
      this.error = 'Por favor completa todos los campos correctamente';
      return;
    }

    this.cargando = true;
    const reserva: Reserva = {
      ...this.form.value,
      destinoId: parseInt(this.form.value.destinoId)
    };

    const operacion = this.reservaId
      ? this.reservaService.actualizarReserva(this.reservaId, reserva)
      : this.reservaService.crearReserva(reserva);

    operacion.subscribe({
      next: () => {
        this.cargando = false;
        this.router.navigate(['/reservas']);
      },
      error: (err) => {
        this.error = 'Error al guardar: ' + err.message;
        this.cargando = false;
      }
    });
  }

  cancelar(): void {
    this.router.navigate(['/reservas']);
  }

  get nombreCliente() {
    return this.form.get('nombreCliente');
  }

  get email() {
    return this.form.get('email');
  }

  get telefonoContacto() {
    return this.form.get('telefonoContacto');
  }

  get destinoId() {
    return this.form.get('destinoId');
  }

  get fechaSalida() {
    return this.form.get('fechaSalida');
  }

  get cantidadPersonas() {
    return this.form.get('cantidadPersonas');
  }

  get montoPago() {
    return this.form.get('montoPago');
  }
}
