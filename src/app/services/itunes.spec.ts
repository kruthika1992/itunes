import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ItunesService } from './itunes.service';
import { Album, Track } from '../models/album';

describe('ItunesService', () => {
  let service: ItunesService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        provideZoneChangeDetection(),
        ItunesService
      ]
    });
    service = TestBed.inject(ItunesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should search albums', () => {
    const term = 'Beatles';
    const mockAlbum: Album = { 
      collectionId: 1, 
      artistName: 'The Beatles', 
      collectionName: 'Test Album', 
      artworkUrl100: 'http://test.jpg', 
      releaseDate: '2020-01-01', 
      trackCount: 10 
    };
    const mockResponse = { results: [mockAlbum] };
    service.searchAlbums(term).subscribe(res => {
      expect(res).toEqual(mockResponse);
    });
    const req = httpMock.expectOne(
      `https://itunes.apple.com/search?term=${term}&entity=album&limit=50`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should get album tracks', () => {
    const id = 123;
    const mockTrack: Track = { trackName: 'Song 1', previewUrl: 'http://test.mp3', trackTimeMillis: 180000 };
    const mockResponse = { results: [mockTrack] };
    service.getAlbumTracks(id).subscribe(res => {
      expect(res).toEqual(mockResponse);
    });
    const req = httpMock.expectOne(
      `https://itunes.apple.com/lookup?id=${id}&entity=song`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should handle search with special characters', () => {
    const term = 'AC/DC';
    const mockAlbum: Album = { 
      collectionId: 2, 
      artistName: 'AC/DC', 
      collectionName: 'Back in Black', 
      artworkUrl100: 'http://test.jpg', 
      releaseDate: '1980-07-25', 
      trackCount: 10 
    };
    const mockResponse = { results: [mockAlbum] };
    service.searchAlbums(term).subscribe(res => {
      expect(res).toEqual(mockResponse);
    });
    const req = httpMock.expectOne(
      `https://itunes.apple.com/search?term=${term}&entity=album&limit=50`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should handle empty search results', () => {
    const term = 'NonExistentArtist12345';
    const mockResponse = { results: [] };
    service.searchAlbums(term).subscribe(res => {
      expect(res).toEqual(mockResponse);
      expect(res.results.length).toBe(0);
    });
    const req = httpMock.expectOne(
      `https://itunes.apple.com/search?term=${term}&entity=album&limit=50`
    );
    req.flush(mockResponse);
  });

  it('should handle error when searching albums', () => {
    const term = 'Beatles';
    service.searchAlbums(term).subscribe(
      () => fail('should have failed with 500 error'),
      error => {
        expect(error.status).toBe(500);
      }
    );
    const req = httpMock.expectOne(
      `https://itunes.apple.com/search?term=${term}&entity=album&limit=50`
    );
    req.flush('Server error', { status: 500, statusText: 'Server Error' });
  });

  it('should handle error when getting album tracks', () => {
    const id = 123;
    service.getAlbumTracks(id).subscribe(
      () => fail('should have failed with 404 error'),
      error => {
        expect(error.status).toBe(404);
      }
    );
    const req = httpMock.expectOne(
      `https://itunes.apple.com/lookup?id=${id}&entity=song`
    );
    req.flush('Not found', { status: 404, statusText: 'Not Found' });
  });
});
