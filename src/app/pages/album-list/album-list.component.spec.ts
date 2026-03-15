

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AlbumListComponent } from './album-list.component';
import { ItunesService } from '../../services/itunes.service';
import { of } from 'rxjs';


describe('AlbumListComponent', () => {
  let component: AlbumListComponent;
  let fixture: ComponentFixture<AlbumListComponent>;
  let itunesServiceSpy: jasmine.SpyObj<ItunesService>;

  beforeEach(async () => {
    itunesServiceSpy = jasmine.createSpyObj('ItunesService', ['searchAlbums']);
    await TestBed.configureTestingModule({
      imports: [AlbumListComponent],
      providers: [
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

  it('should search albums and set albums/visibleAlbums', () => {
    const mockResults = [
      { collectionName: 'A', releaseDate: '2020-01-01' },
      { collectionName: 'B', releaseDate: '2021-01-01' }
    ];
    itunesServiceSpy.searchAlbums.and.returnValue(of({ results: mockResults }));
    component.searchTerm = 'Beatles';
    component.searchAlbums();
    expect(component.albums).toEqual(mockResults);
    expect(component.visibleAlbums.length).toBeGreaterThan(0);
    expect(component.loading).toBeFalse();
  });

  it('should load more albums', () => {
    component.albums = Array.from({ length: 40 }, (_, i) => ({ collectionName: `Album${i}` }));
    component.visibleAlbums = component.albums.slice(0, 20);
    component.loadMore();
    expect(component.visibleAlbums.length).toBe(40);
  });

  it('should sort albums by name', () => {
    component.albums = [
      { collectionName: 'B', releaseDate: '2021-01-01' },
      { collectionName: 'A', releaseDate: '2020-01-01' }
    ];
    component.visibleAlbums = component.albums.slice();
    component.sortOption = 'name';
    component.sortAlbums();
    expect(component.albums[0].collectionName).toBe('A');
  });

  it('should sort albums by date', () => {
    component.albums = [
      { collectionName: 'A', releaseDate: '2020-01-01' },
      { collectionName: 'B', releaseDate: '2021-01-01' }
    ];
    component.visibleAlbums = component.albums.slice();
    component.sortOption = 'date';
    component.sortAlbums();
    expect(component.albums[0].collectionName).toBe('B');
  });
});
