import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DestinoService, Destino } from '../../services/destino.service';

@Component({
  selector: 'app-destino-form',
  templateUrl: './destino-form.component.html',
  styleUrls: ['./destino-form.component.css'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule]
})
export class DestinoFormComponent implements OnInit {
  form: FormGroup;
  destinoId: number | null = null;
  cargando = false;
  error = '';
  titulo = 'Crear Nuevo Destino';

  constructor(
    private fb: FormBuilder,
    private destinoService: DestinoService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      pais: ['', [Validators.required, Validators.minLength(2)]],
      descripcion: ['', [Validators.required, Validators.minLength(10)]],
      costo: ['', [Validators.required, Validators.min(0)]],
      dias: ['', [Validators.required, Validators.min(1)]],
      imagen: [''],
      disponible: [true]
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.destinoId = params['id'];
        this.titulo = 'Editar Destino';
        if (this.destinoId) {
          this.cargarDestino(this.destinoId);
        }
      }
    });
  }

  cargarDestino(id: number): void {
    this.cargando = true;
    this.destinoService.obtenerDestinoPorId(id).subscribe({
      next: (destino) => {
        this.form.patchValue(destino);
        this.cargando = false;
      },
      error: (err) => {
        this.error = 'Error al cargar el destino';
        this.cargando = false;
        console.error(err);
      }
    });
  }

  guardar(): void {
    if (this.form.invalid) {
      this.error = 'Por favor completa todos los campos correctamente';
      return;
    }

    this.cargando = true;
    const destino: Destino = this.form.value;

    const operacion = this.destinoId
      ? this.destinoService.actualizarDestino(this.destinoId, destino)
      : this.destinoService.crearDestino(destino);

    operacion.subscribe({
      next: () => {
        this.cargando = false;
        this.router.navigate(['/destinos']);
      },
      error: (err) => {
        this.error = 'Error al guardar: ' + err.message;
        this.cargando = false;
        console.error(err);
      }
    });
  }

  cancelar(): void {
    this.router.navigate(['/destinos']);
  }

  get nombre() {
    return this.form.get('nombre');
  }

  get pais() {
    return this.form.get('pais');
  }

  get descripcion() {
    return this.form.get('descripcion');
  }

  get costo() {
    return this.form.get('costo');
  }

  get dias() {
    return this.form.get('dias');
  }
}
