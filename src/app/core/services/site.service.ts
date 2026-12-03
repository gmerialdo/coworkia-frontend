import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Site } from '../../models/site.model';

@Injectable({
  providedIn: 'root',
})
export class SiteService {

  private readonly apiUrl = 'http://localhost:8080/api/sites';

  constructor(private readonly http: HttpClient) {}

  // récupération de la liste des sites
  getSites(): Observable<Site[]> {return this.http.get<Site[]>(this.apiUrl);}

  // récupération d'un site par son identifiant
  getSiteById(id: number): Observable<Site> {return this.http.get<Site>(`${this.apiUrl}/${id}`);}
}
