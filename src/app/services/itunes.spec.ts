
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ItunesService } from './itunes.service';

describe('ItunesService', () => {
  let service: ItunesService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ItunesService]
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
    const mockResponse = { results: [{ collectionName: 'Test Album' }] };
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
    const mockResponse = { results: [{ trackName: 'Song 1' }] };
    service.getAlbumTracks(id).subscribe(res => {
      expect(res).toEqual(mockResponse);
    });
    const req = httpMock.expectOne(
      `https://itunes.apple.com/lookup?id=${id}&entity=song`
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });
});
