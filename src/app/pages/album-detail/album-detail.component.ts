import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ItunesService } from '../../services/itunes.service';
import { NgIf, NgFor, DatePipe, DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-album-detail',
  standalone: true,
  imports: [NgIf, NgFor, DatePipe, DecimalPipe],
  templateUrl: './album-detail.component.html',
  styleUrls: ['./album-detail.component.scss']
})
export class AlbumDetailComponent implements OnInit {

  album: any;
  tracks: any[] = [];
  audio = new Audio();
  currentPreview: string | null = null;

  constructor(private route: ActivatedRoute, private itunes: ItunesService) {}

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.itunes.getAlbumTracks(id).subscribe(res => {
      this.album = res.results[0];
      this.tracks = res.results.slice(1);
    });
  }

  playPreview(track: any) {
    if (!track.previewUrl) return;
    if (this.currentPreview === track.previewUrl) {
      // Pause if same track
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