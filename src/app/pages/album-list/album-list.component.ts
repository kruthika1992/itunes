import { Component, OnInit, HostListener } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ItunesService } from '../../services/itunes.service';

@Component({
  selector: 'app-album-list',
  standalone: true,
  imports: [NgFor, NgIf, RouterLink, FormsModule],
  templateUrl: './album-list.component.html',
  styleUrls: ['./album-list.component.scss']
})
export class AlbumListComponent implements OnInit {
  albums: any[] = [];
  visibleAlbums: any[] = [];
  itemsPerLoad = 20;
  sortOption = 'name';
  loading = false;
  searchTerm = 'Beatles';

  constructor(private itunes: ItunesService) {}

  ngOnInit() {
    this.searchAlbums();
  }

  searchAlbums() {
    if (!this.searchTerm.trim()) return;
    this.loading = true;
    this.albums = [];
    this.visibleAlbums = [];

    this.itunes.searchAlbums(this.searchTerm).subscribe(res => {
      this.albums = res.results;
      this.visibleAlbums = this.albums.slice(0, this.itemsPerLoad);
      this.loading = false;
    });
  }

  loadMore() {
    const next = this.visibleAlbums.length + this.itemsPerLoad;
    this.visibleAlbums = this.albums.slice(0, next);
  }

  sortAlbums() {
    if (this.sortOption === 'name') {
      this.albums.sort((a, b) => a.collectionName.localeCompare(b.collectionName));
    } else if (this.sortOption === 'date') {
      this.albums.sort((a, b) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime());
    }
    this.visibleAlbums = this.albums.slice(0, this.visibleAlbums.length);
  }

  @HostListener('window:scroll')
  onScroll() {
    if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight) {
      this.loadMore();
    }
  }
}