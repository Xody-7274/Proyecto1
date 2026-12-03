import { Component, computed, inject, OnInit, signal } from '@angular/core';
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
  listaDeFrases = signal<Frase[]>([]);
  errorCarga = signal<string | null>(null);

  // Paginación
  readonly opcionesTamano: number[] = [5, 10, 20, 50];
  tamanoPagina = signal<number>(10);
  paginaActual = signal<number>(1);

  totalPaginas = computed(() =>
    Math.max(1, Math.ceil(this.listaDeFrases().length / this.tamanoPagina())),
  );

  frasesPagina = computed(() => {
    const inicio = (this.paginaActual() - 1) * this.tamanoPagina();
    return this.listaDeFrases().slice(inicio, inicio + this.tamanoPagina());
  });

  // Ventana de hasta 5 números de página alrededor de la actual
  paginas = computed(() => {
    const total = this.totalPaginas();
    const inicio = Math.max(1, Math.min(this.paginaActual() - 2, total - 4));
    const fin = Math.min(total, inicio + 4);
    return Array.from({ length: fin - inicio + 1 }, (_, i) => inicio + i);
  });

  rangoDesde = computed(() =>
    this.listaDeFrases().length === 0 ? 0 : (this.paginaActual() - 1) * this.tamanoPagina() + 1,
  );

  rangoHasta = computed(() =>
    Math.min(this.paginaActual() * this.tamanoPagina(), this.listaDeFrases().length),
  );

  ngOnInit(): void {
    this.cargarFrases();
  }

  irAPagina(pagina: number): void {
    this.paginaActual.set(Math.min(Math.max(1, pagina), this.totalPaginas()));
  }

  cambiarTamano(valor: string | number): void {
    this.tamanoPagina.set(Number(valor));
    this.paginaActual.set(1);
  }

  private cargarFrases(): void {
    this.fraseService.mostrarFrases().subscribe({
      next: (lasFrases) => {
        this.errorCarga.set(null);
        this.listaDeFrases.set(lasFrases);
        // Si se eliminó la última frase de la última página, retrocede
        if (this.paginaActual() > this.totalPaginas()) {
          this.paginaActual.set(this.totalPaginas());
        }
      },
      error: (err) => {
        console.log('Error al cargar todas las frases: ', err);
        this.errorCarga.set(
          err.status === 0
            ? 'No hay conexión con el servidor (¿está encendido en el puerto 8083? ¿CORS?).'
            : `El servidor respondió con el error ${err.status}.`,
        );
      },
    });
  }

  eliminarFrase(laFrase: Frase): void {
    Swal.fire({
      title: '¿Estás seguro?',
      text: 'Esta acción no se podrá revertir!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#002060',
      cancelButtonColor: '#d33',
      confirmButtonText: '¡Sí, eliminalo!',
    }).then((result) => {
      if (result.isConfirmed) {
        this.fraseService.eliminarFrase(laFrase.idFrase).subscribe({
          next: () => {
            Swal.fire({
              title: 'Frase eliminada!',
              text: 'La frase seleccionada se eliminó satisfactoriamente.',
              icon: 'success',
              confirmButtonColor: '#002060',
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
