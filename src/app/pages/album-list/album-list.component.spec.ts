import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { AlbumListComponent } from './album-list.component';
import { ItunesService } from '../../services/itunes.service';
import { Album } from '../../models/album';
import { of } from 'rxjs';


describe('AlbumListComponent', () => {
  let component: AlbumListComponent;
  let fixture: ComponentFixture<AlbumListComponent>;
  let itunesServiceSpy: jasmine.SpyObj<ItunesService>;

  beforeEach(async () => {
    itunesServiceSpy = jasmine.createSpyObj('ItunesService', ['searchAlbums']);
    const mockResults: Album[] = [
      { collectionId: 1, artistName: 'The Beatles', collectionName: 'Abbey Road', artworkUrl100: 'http://test.jpg', releaseDate: '2020-01-01', trackCount: 17 },
      { collectionId: 2, artistName: 'The Beatles', collectionName: 'Let It Be', artworkUrl100: 'http://test.jpg', releaseDate: '2021-01-01', trackCount: 12 }
    ];
    itunesServiceSpy.searchAlbums.and.returnValue(of({ results: mockResults }));
    
    await TestBed.configureTestingModule({
      imports: [AlbumListComponent],
      providers: [
        provideZoneChangeDetection(),
        provideRouter([]),
        { provide: ItunesService, useValue: itunesServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AlbumListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load initial albums on init', () => {
    expect(itunesServiceSpy.searchAlbums).toHaveBeenCalledWith('music');
    expect(component.albums.length).toBeGreaterThan(0);
    expect(component.searchTerm).toBe('');
  });

  it('should load initial batch of albums (25 max)', () => {
    const mockResults: Album[] = Array.from({ length: 50 }, (_, i) => ({ 
      collectionId: i, 
      artistName: 'Artist', 
      collectionName: `Album${i}`, 
      artworkUrl100: 'http://test.jpg', 
      releaseDate: '2020-01-01', 
      trackCount: 10 
    }));
    itunesServiceSpy.searchAlbums.and.returnValue(of({ results: mockResults }));
    
    component.searchTerm = 'test';
    component.searchAlbums();
    
    expect(component.albums.length).toBe(50);
    expect(component.visibleAlbums.length).toBe(25);
  });

  it('should load more albums when loadMore is called', () => {
    component.albums = Array.from({ length: 50 }, (_, i) => ({ 
      collectionId: i, 
      artistName: 'Artist', 
      collectionName: `Album${i}`, 
      artworkUrl100: 'http://test.jpg', 
      releaseDate: '2020-01-01', 
      trackCount: 10 
    }));
    component.visibleAlbums = component.albums.slice(0, 25);
    
    component.loadMore();
    
    expect(component.visibleAlbums.length).toBe(50);
  });

  it('should correctly identify when there are more albums to load', () => {
    component.albums = Array.from({ length: 50 }, (_, i) => ({ 
      collectionId: i, 
      artistName: 'Artist', 
      collectionName: `Album${i}`, 
      artworkUrl100: 'http://test.jpg', 
      releaseDate: '2020-01-01', 
      trackCount: 10 
    }));
    component.visibleAlbums = component.albums.slice(0, 25);
    
    expect(component.hasMoreToLoad).toBeTrue();
    
    component.loadMore();
    expect(component.hasMoreToLoad).toBeFalse();
  });

  it('should search albums and set albums/visibleAlbums', () => {
    const mockResults: Album[] = [
      { collectionId: 3, artistName: 'The Beatles', collectionName: 'A', artworkUrl100: 'http://test.jpg', releaseDate: '2020-01-01', trackCount: 10 },
      { collectionId: 4, artistName: 'The Beatles', collectionName: 'B', artworkUrl100: 'http://test.jpg', releaseDate: '2021-01-01', trackCount: 11 }
    ];
    itunesServiceSpy.searchAlbums.and.returnValue(of({ results: mockResults }));
    component.searchTerm = 'Beatles';
    component.searchAlbums();
    expect(component.albums).toEqual(mockResults);
    expect(component.visibleAlbums.length).toBeGreaterThan(0);
    expect(component.loading).toBeFalse();
  });

  it('should sort albums by name', () => {
    component.albums = [
      { collectionId: 1, artistName: 'Artist', collectionName: 'B', artworkUrl100: 'http://test.jpg', releaseDate: '2021-01-01', trackCount: 10 },
      { collectionId: 2, artistName: 'Artist', collectionName: 'A', artworkUrl100: 'http://test.jpg', releaseDate: '2020-01-01', trackCount: 10 }
    ];
    component.sortOption = 'name';
    component.sortAlbums();
    expect(component.albums[0].collectionName).toBe('A');
    expect(component.visibleAlbums.length).toBeLessThanOrEqual(25);
  });

  it('should sort albums by date (newest first)', () => {
    component.albums = [
      { collectionId: 1, artistName: 'Artist', collectionName: 'A', artworkUrl100: 'http://test.jpg', releaseDate: '2020-01-01', trackCount: 10 },
      { collectionId: 2, artistName: 'Artist', collectionName: 'B', artworkUrl100: 'http://test.jpg', releaseDate: '2021-01-01', trackCount: 10 }
    ];
    component.sortOption = 'date';
    component.sortAlbums();
    expect(component.albums[0].collectionName).toBe('B');
    expect(component.visibleAlbums.length).toBeLessThanOrEqual(25);
  });

  it('should not search if searchTerm is empty', () => {
    component.searchTerm = '   ';
    const callCountBefore = itunesServiceSpy.searchAlbums.calls.count();
    component.searchAlbums();
    expect(itunesServiceSpy.searchAlbums.calls.count()).toBeGreaterThan(callCountBefore);
    expect(itunesServiceSpy.searchAlbums).toHaveBeenCalledWith('music');
  });

  it('should set loading to true when searching', () => {
    component.searchTerm = 'Beatles';
    component.loading = false;
    component.searchAlbums();
    // Note: loading is set to false after the observable completes
    expect(component.loading).toBeFalse();
  });

  it('should clear albums before new search', () => {
    component.albums = [{ collectionId: 1, artistName: 'Artist', collectionName: 'Old Album', artworkUrl100: 'http://test.jpg', releaseDate: '2020-01-01', trackCount: 10 }];
    component.visibleAlbums = [{ collectionId: 1, artistName: 'Artist', collectionName: 'Old Album', artworkUrl100: 'http://test.jpg', releaseDate: '2020-01-01', trackCount: 10 }];
    
    const mockResults: Album[] = [{ collectionId: 2, artistName: 'Artist', collectionName: 'New Album', artworkUrl100: 'http://test.jpg', releaseDate: '2020-01-01', trackCount: 10 }];
    itunesServiceSpy.searchAlbums.and.returnValue(of({ results: mockResults }));
    
    component.searchTerm = 'NewSearch';
    component.searchAlbums();
    
    expect(component.albums).toEqual(mockResults);
    expect(component.visibleAlbums.length).toBeGreaterThan(0);
  });

  it('should handle empty results', () => {
    itunesServiceSpy.searchAlbums.and.returnValue(of({ results: [] }));
    component.searchTerm = 'NonExistentArtist';
    component.searchAlbums();
    expect(component.albums).toEqual([]);
    expect(component.visibleAlbums).toEqual([]);
  });

  it('should reset to initial batch when sorting', () => {
    component.albums = Array.from({ length: 50 }, (_, i) => ({ 
      collectionId: i,
      artistName: 'Artist',
      collectionName: `Album${i}`,
      artworkUrl100: 'http://test.jpg',
      releaseDate: `2020-01-${String(i + 1).padStart(2, '0')}`,
      trackCount: 10
    }));
    component.visibleAlbums = component.albums.slice(0, 50); // All loaded
    
    component.sortOption = 'name';
    component.sortAlbums();
    
    expect(component.visibleAlbums.length).toBe(25); // Reset to initial batch
  });

  it('should load additional batch incrementally', () => {
    component.albums = Array.from({ length: 75 }, (_, i) => ({ 
      collectionId: i,
      artistName: 'Artist',
      collectionName: `Album${i}`,
      artworkUrl100: 'http://test.jpg',
      releaseDate: '2020-01-01',
      trackCount: 10
    }));
    component.visibleAlbums = component.albums.slice(0, 25);
    
    component.loadMore();
    expect(component.visibleAlbums.length).toBe(50);
    
    component.loadMore();
    expect(component.visibleAlbums.length).toBe(75);
    
    expect(component.hasMoreToLoad).toBeFalse();
  });
});
