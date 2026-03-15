import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ItunesService {

  private baseUrl = 'https://itunes.apple.com';

  constructor(private http: HttpClient) {}

  searchAlbums(term: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/search?term=${term}&entity=album&limit=50`);
  }

  getAlbumTracks(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/lookup?id=${id}&entity=song`);
  }

}