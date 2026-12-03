import { Component, inject, OnInit, signal } from '@angular/core';
import { Frase } from '../../models/frase';
import { FormsModule } from '@angular/forms';
import { FraseService } from '../../service/frase-service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import Swal from 'sweetalert2';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-frase-form',
  styleUrl: './frase-form.css',
  templateUrl: './frase-form.html',
})
export class FraseForm implements OnInit {
  titulo: string = 'Frases Form';
  //laFrase : Frase = new Frase();
  laFrase = signal<Frase>(new Frase());
  private router = inject(Router);
  private activatedRoute = inject(ActivatedRoute);
  private service = inject(FraseService);

  ngOnInit(): void {
    this.mostrarFrase();
  }

  mostrarFrase(): void {
    this.activatedRoute.params.subscribe({
      next: (params) => {
        const id = params['id'];
        if (id) {
          this.service.leerFrase(id).subscribe({
            next: (laFraseObtenida) => {
              this.laFrase.set(laFraseObtenida);
            },
            error: (err) => console.log('Error al obtener la frase:', err),
          });
        }
      },
    });
  }

  registrarFrase(): void {
    this.service.crearFrase(this.laFrase()).subscribe({
      next: () => {
        this.router.navigate(['/listado']);
        Swal.fire('Registrar Frase', 'La frase se registro correctamente', 'success');
      },
      error: (err) => {
        console.error('Error al registrar la nueva frase:', err);
        Swal.fire('Registrar Frase', 'Error al registrar la nueva frase', 'error');
      },
    });
  }

  actualizarFrase(): void {
    this.service.actualizarFrase(this.laFrase()).subscribe({
      next: () => {
        this.router.navigate(['/listado']);
        Swal.fire('Actualizar Frase', 'La frase se actualizo correctamente', 'success');
      },
      error: (err) => {
        console.error('Error al actualizar la frase:', err);
        Swal.fire('Actualizar Frase', 'Error al actualizar la frase', 'error');
      },
    });
  }
}
