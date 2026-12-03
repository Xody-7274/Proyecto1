import { Component, inject, OnInit, signal } from '@angular/core';
import { Frase } from '../../models/frase';
import Swal from 'sweetalert2';
import { FraseService } from '../../service/frase-service';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-lista-de-frases',
  styleUrl: './lista-de-frases.css',
  templateUrl: './lista-de-frases.html',
})
export class ListaDeFrases implements OnInit {
  private fraseService = inject(FraseService);
  titulo: string = 'Lista de Frases';
  //listaDeFrases : Frase[] = [];
  listaDeFrases = signal<Frase[]>([]);

  ngOnInit(): void {
    this.cargarFrases();
  }

  private cargarFrases(): void {
    this.fraseService.mostrarFrases().subscribe({
      next: (lasFrases) => {
        this.listaDeFrases.set(lasFrases);
      },
      error: (err) => console.log('Error al cargar todas las frases: ', err),
    });
  }

  eliminarFrase(laFrase: Frase): void {
    Swal.fire({
      title: '¿Estás seguro?',
      text: 'Esta acción no se podrá revertir!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: '¡Sí, eliminalo!',
    }).then((result) => {
      if (result.isConfirmed) {
        //Aquí va la logica de eliminación
        this.fraseService.eliminarFrase(laFrase.idFrase).subscribe({
          next: () => {
            Swal.fire({
              title: 'Frase eliminada!',
              text: 'La frase seleccionada se eliminó satisfactoriamente.',
              icon: 'success',
            });
            this.cargarFrases();
          },
          error: (err) => {
            console.log('Error al eliminar la frase: ', err);
            Swal.fire('Error', `No fue posible eliminar la frase ${laFrase.idFrase}.`, 'error');
          },
        });
      }
    });
  }
}
