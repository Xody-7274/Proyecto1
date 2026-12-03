import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { Frase } from '../models/frase';

@Service()
export class FraseService {
  private urlEndPoint : string = 'http://localhost:8083/api/v1/frases/frase';
  private http = inject (HttpClient);
  private headers = new HttpHeaders(
    {
      'Content-Type':'application/json'
    }
  );

  mostrarFrases(): Observable<Frase[]> {
    return this.http.get<Frase[]>(this.urlEndPoint);
  }

  leerFrase(id : number): Observable<Frase> {
    return this.http.get<Frase>(`${this.urlEndPoint}/${id}`);
  }

  crearFrase(frase : Frase): Observable<Frase> {
    return this.http.post<Frase>(this.urlEndPoint, frase, {headers: this.headers});
  }

  eliminarFrase(id : number): Observable<void> {
    return this.http.delete<void>(`${this.urlEndPoint}/${id}`, {headers: this.headers});
  }

  actualizarFrase(frase : Frase): Observable<Frase> {
    return this.http.put<Frase>(`${this.urlEndPoint}/${frase.idFrase}`, frase, {headers: this.headers});
  }

}
