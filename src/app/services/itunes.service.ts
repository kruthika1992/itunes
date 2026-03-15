import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Album, Track } from '../models/album';

interface ItunesResponse {
  results: (Album | Track)[];
}

@Injectable({
  providedIn: 'root'
})
export class ItunesService {
  private readonly baseUrl = 'https://itunes.apple.com';

  constructor(private http: HttpClient) {}

  searchAlbums(term: string): Observable<ItunesResponse> {
    return this.http.get<ItunesResponse>(`${this.baseUrl}/search?term=${term}&entity=album&limit=50`);
  }

  getAlbumTracks(id: number): Observable<ItunesResponse> {
    return this.http.get<ItunesResponse>(`${this.baseUrl}/lookup?id=${id}&entity=song`);
  }
}