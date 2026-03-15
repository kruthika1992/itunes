import { Component, OnInit, PLATFORM_ID, inject, afterNextRender } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ItunesService } from '../../services/itunes.service';
import { Album, Track } from '../../models/album';

@Component({
  selector: 'app-album-detail',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink],
  templateUrl: './album-detail.component.html',
  styleUrls: ['./album-detail.component.scss']
})
export class AlbumDetailComponent implements OnInit {

  album: Album | null = null;
  tracks: Track[] = [];
  audio: HTMLAudioElement | null = null;
  currentPreview: string | null = null;
  
  private platformId = inject(PLATFORM_ID);

  constructor(private route: ActivatedRoute, private itunes: ItunesService) {
    afterNextRender(() => {
      this.audio = new Audio();
    });
  }

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.itunes.getAlbumTracks(id).subscribe(res => {
      const results = res.results;
      this.album = results[0] as Album;
      this.tracks = results.slice(1) as Track[];
    });
  }

  playPreview(track: Track) {
    if (!track.previewUrl || !this.audio) return;
    if (this.currentPreview === track.previewUrl) {
      this.audio.pause();
      this.currentPreview = null;
    } else {
      this.audio.pause();
      this.audio.src = track.previewUrl;
      this.audio.load();
      this.audio.play();
      this.currentPreview = track.previewUrl;
    }
  }
}