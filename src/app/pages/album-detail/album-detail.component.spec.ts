import { AlbumDetailComponent } from './album-detail.component';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { ItunesService } from '../../services/itunes.service';

describe('AlbumDetailComponent', () => {
	let component: AlbumDetailComponent;
	let itunesServiceSpy: jasmine.SpyObj<ItunesService>;
	let routeStub: any;

	beforeEach(() => {
		itunesServiceSpy = jasmine.createSpyObj('ItunesService', ['getAlbumTracks']);
		routeStub = {
			snapshot: {
				paramMap: {
					get: () => '123'
				}
			}
		};
		component = new AlbumDetailComponent(routeStub as any, itunesServiceSpy);
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should load album and tracks on ngOnInit', () => {
		const mockResults = [
			{ collectionName: 'Test Album' },
			{ trackName: 'Track 1' },
			{ trackName: 'Track 2' }
		];
		itunesServiceSpy.getAlbumTracks.and.returnValue(of({ results: mockResults }));
		component.ngOnInit();
		expect(component.album).toEqual(mockResults[0]);
		expect(component.tracks).toEqual([mockResults[1], mockResults[2]]);
	});

	it('should play preview', () => {
		const playSpy = spyOn(component.audio, 'play');
		const track = { previewUrl: 'http://test/preview.mp3' };
		component.playPreview(track);
		expect(component.audio.src).toBe(track.previewUrl);
		expect(playSpy).toHaveBeenCalled();
		expect(component.currentPreview).toBe(track.previewUrl);
	});
});
