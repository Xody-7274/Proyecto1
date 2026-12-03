import { Component, computed, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

type Unidad = 'C' | 'F' | 'K' | 'R' | 'Re';

interface InfoUnidad {
  id: Unidad;
  nombre: string;
  simbolo: string;
  color: string;
}

@Component({
  imports: [FormsModule, DecimalPipe],
  selector: 'app-conversor',
  styleUrl: './conversor.css',
  templateUrl: './conversor.html',
})
export class Conversor {
  titulo: string = 'Conversor de Temperaturas';

  readonly unidades: InfoUnidad[] = [
    { id: 'C', nombre: 'Celsius', simbolo: '°C', color: 'primary' },
    { id: 'F', nombre: 'Fahrenheit', simbolo: '°F', color: 'danger' },
    { id: 'K', nombre: 'Kelvin', simbolo: 'K', color: 'success' },
    { id: 'R', nombre: 'Rankine', simbolo: '°R', color: 'warning' },
    { id: 'Re', nombre: 'Réaumur', simbolo: '°Ré', color: 'info' },
  ];

  valor = signal<number | null>(0);
  unidadOrigen = signal<Unidad>('C');

  // Todo se convierte primero a Celsius y de ahí a la unidad destino
  private aCelsius(v: number, u: Unidad): number {
    switch (u) {
      case 'C': return v;
      case 'F': return ((v - 32) * 5) / 9;
      case 'K': return v - 273.15;
      case 'R': return ((v - 491.67) * 5) / 9;
      case 'Re': return (v * 5) / 4;
    }
  }

  private desdeCelsius(c: number, u: Unidad): number {
    switch (u) {
      case 'C': return c;
      case 'F': return (c * 9) / 5 + 32;
      case 'K': return c + 273.15;
      case 'R': return ((c + 273.15) * 9) / 5;
      case 'Re': return (c * 4) / 5;
    }
  }

  private celsius = computed(() => {
    const v = this.valor();
    return v === null ? null : this.aCelsius(v, this.unidadOrigen());
  });

  bajoCeroAbsoluto = computed(() => {
    const c = this.celsius();
    return c !== null && c < -273.15;
  });

  resultados = computed(() => {
    const c = this.celsius();
    if (c === null || this.bajoCeroAbsoluto()) return [];
    return this.unidades.map((u) => ({
      ...u,
      valor: this.desdeCelsius(c, u.id),
      esOrigen: u.id === this.unidadOrigen(),
    }));
  });

  cambiarUnidad(u: Unidad): void {
    this.unidadOrigen.set(u);
  }
}
