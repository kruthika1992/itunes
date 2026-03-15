import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { AlbumDetailComponent } from './album-detail.component';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { ItunesService } from '../../services/itunes.service';
import { Album, Track } from '../../models/album';

describe('AlbumDetailComponent', () => {
	let component: AlbumDetailComponent;
	let fixture: ComponentFixture<AlbumDetailComponent>;
	let itunesServiceSpy: jasmine.SpyObj<ItunesService>;
	let routeStub: any;

	beforeEach(async () => {
		itunesServiceSpy = jasmine.createSpyObj('ItunesService', ['getAlbumTracks']);
		routeStub = {
			snapshot: {
				paramMap: {
					get: () => '123'
				}
			}
		};
		
		const mockAlbum: Album = { 
			collectionId: 123, 
			artistName: 'The Beatles', 
			collectionName: 'Abbey Road', 
			artworkUrl100: 'http://test.jpg', 
			releaseDate: '1969-09-26', 
			trackCount: 17 
		};
		const mockTracks: Track[] = [
			{ trackName: 'Come Together', previewUrl: 'http://test1.mp3', trackTimeMillis: 250000 },
			{ trackName: 'Something', previewUrl: 'http://test2.mp3', trackTimeMillis: 180000 }
		];
		const mockResults: (Album | Track)[] = [mockAlbum, ...mockTracks];
		itunesServiceSpy.getAlbumTracks.and.returnValue(of({ results: mockResults }));
		
		await TestBed.configureTestingModule({
			imports: [AlbumDetailComponent],
			providers: [
				provideZoneChangeDetection(),
				{ provide: ActivatedRoute, useValue: routeStub },
				{ provide: ItunesService, useValue: itunesServiceSpy }
			]
		}).compileComponents();
		
		fixture = TestBed.createComponent(AlbumDetailComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should load album and tracks on ngOnInit', () => {
		const mockAlbum: Album = { 
			collectionId: 456, 
			artistName: 'The Beatles', 
			collectionName: 'Test Album', 
			artworkUrl100: 'http://test.jpg', 
			releaseDate: '1970-01-01', 
			trackCount: 2 
		};
		const mockTracks: Track[] = [
			{ trackName: 'Track 1' },
			{ trackName: 'Track 2' }
		];
		const mockResults: (Album | Track)[] = [mockAlbum, ...mockTracks];
		itunesServiceSpy.getAlbumTracks.and.returnValue(of({ results: mockResults }));
		component.ngOnInit();
		expect(component.album).toEqual(mockAlbum);
		expect(component.tracks).toEqual(mockTracks);
	});

	it('should play preview', () => {
		expect(component.audio).toBeTruthy();
		const playSpy = spyOn(component.audio!, 'play');
		const loadSpy = spyOn(component.audio!, 'load');
		const track: Track = { trackName: 'Test Track', previewUrl: 'http://test/preview.mp3' };
		component.playPreview(track);
		expect(component.audio!.src).toBe(track.previewUrl!);
		expect(loadSpy).toHaveBeenCalled();
		expect(playSpy).toHaveBeenCalled();
		expect(component.currentPreview).toBe(track.previewUrl!);
	});
	
	it('should pause if same track is played again', () => {
		expect(component.audio).toBeTruthy();
		const pauseSpy = spyOn(component.audio!, 'pause');
		spyOn(component.audio!, 'play');
		spyOn(component.audio!, 'load');
		const track: Track = { trackName: 'Test Track', previewUrl: 'http://test/preview.mp3' };
		
		component.playPreview(track);
		expect(component.currentPreview).toBe(track.previewUrl!);
		
		component.playPreview(track);
		expect(pauseSpy).toHaveBeenCalled();
		expect(component.currentPreview).toBeNull();
	});
	
	it('should not play if track has no previewUrl', () => {
		expect(component.audio).toBeTruthy();
		const playSpy = spyOn(component.audio!, 'play');
		const track: Track = { trackName: 'Test Track', previewUrl: undefined };
		component.playPreview(track);
		expect(playSpy).not.toHaveBeenCalled();
	});
	
	it('should switch tracks when playing a different track', () => {
		expect(component.audio).toBeTruthy();
		const pauseSpy = spyOn(component.audio!, 'pause');
		spyOn(component.audio!, 'play');
		spyOn(component.audio!, 'load');
		
		const track1: Track = { trackName: 'Track 1', previewUrl: 'http://test/preview1.mp3' };
		const track2: Track = { trackName: 'Track 2', previewUrl: 'http://test/preview2.mp3' };
		
		component.playPreview(track1);
		expect(component.currentPreview).toBe(track1.previewUrl!);
		
		component.playPreview(track2);
		expect(pauseSpy).toHaveBeenCalled();
		expect(component.audio!.src).toBe(track2.previewUrl!);
		expect(component.currentPreview).toBe(track2.previewUrl!);
	});
});
