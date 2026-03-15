import { Component, OnInit, HostListener } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ItunesService } from '../../services/itunes.service';
import { Album } from '../../models/album';

@Component({
  selector: 'app-album-list',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './album-list.component.html',
  styleUrls: ['./album-list.component.scss']
})
export class AlbumListComponent implements OnInit {
  albums: Album[] = [];
  visibleAlbums: Album[] = [];
  itemsPerLoad = 25;
  sortOption = 'name';
  loading = false;
  searchTerm = '';

  constructor(private itunes: ItunesService) {}

  ngOnInit() {
    this.loadAlbums('music');
  }

  @HostListener('window:scroll')
  onScroll() {
    const scrollPosition = window.pageYOffset + window.innerHeight;
    const pageHeight = document.documentElement.scrollHeight;
    
    if (scrollPosition >= pageHeight * 0.8 && !this.loading && this.hasMoreToLoad) {
      this.loadMore();
    }
  }

  searchAlbums() {
    if (!this.searchTerm.trim()) {
      this.loadAlbums('music');
      return;
    }
    this.loadAlbums(this.searchTerm);
  }

  private loadAlbums(searchTerm: string) {
    this.loading = true;
    this.albums = [];
    this.visibleAlbums = [];

    this.itunes.searchAlbums(searchTerm).subscribe(res => {
      this.albums = res.results as Album[];
      this.loadInitialBatch();
      this.loading = false;
    });
  }

  private loadInitialBatch() {
    this.visibleAlbums = this.albums.slice(0, this.itemsPerLoad);
  }

  get hasMoreToLoad(): boolean {
    return this.visibleAlbums.length < this.albums.length;
  }

  loadMore() {
    const currentLength = this.visibleAlbums.length;
    const nextBatch = this.albums.slice(currentLength, currentLength + this.itemsPerLoad);
    this.visibleAlbums = [...this.visibleAlbums, ...nextBatch];
  }

  sortAlbums() {
    if (this.sortOption === 'name') {
      this.albums.sort((a, b) => a.collectionName.localeCompare(b.collectionName));
    } else if (this.sortOption === 'date') {
      this.albums.sort((a, b) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime());
    }
    this.loadInitialBatch();
  }
}