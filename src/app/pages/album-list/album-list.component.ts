import { Component, OnInit, HostListener, OnDestroy, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { ItunesService } from '../../services/itunes.service';
import { Album } from '../../models/album';
import { CustomDropdownComponent, DropdownOption } from './custom-dropdown/custom-dropdown.component';

@Component({
  selector: 'app-album-list',
  standalone: true,
  imports: [RouterLink, FormsModule, CustomDropdownComponent],
  templateUrl: './album-list.component.html',
  styleUrls: ['./album-list.component.scss']
})
export class AlbumListComponent implements OnInit, OnDestroy {
  albums: Album[] = [];
  visibleAlbums: Album[] = [];
  itemsPerLoad = 25;
  sortOption = 'name';
  loading = false;
  searchTerm = '';
  private readonly DEFAULT_SEARCH_TERM = 'music';
  
  sortOptions: DropdownOption[] = [
    { value: 'name', label: 'Sort by Name' },
    { value: 'date', label: 'Sort by Date' }
  ];
  
  private searchTermSubject = new Subject<string>();
  private searchSubscription?: Subscription;

  constructor(
    private itunes: ItunesService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.setupLiveSearch();
      this.searchTermSubject.next(this.DEFAULT_SEARCH_TERM);
    }
  }

  ngOnDestroy() {
    this.searchSubscription?.unsubscribe();
  }

  private setupLiveSearch() {
    this.searchSubscription = this.searchTermSubject.pipe(
      debounceTime(100),
      distinctUntilChanged(),
      switchMap(term => {
        const searchValue = term.trim() || this.DEFAULT_SEARCH_TERM;
        this.loading = true;
        this.albums = [];
        this.visibleAlbums = [];
        return this.itunes.searchAlbums(searchValue);
      })
    ).subscribe(res => {
      this.albums = res.results as Album[];
      this.sortAlbums();
      this.loading = false;
    });
  }

  onSearchInput(value: string) {
    this.searchTerm = value;
    this.searchTermSubject.next(value);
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
    this.searchTermSubject.next(this.searchTerm);
  }

  onSortChange(value: string) {
    this.sortOption = value;
    this.sortAlbums();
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
    const sortFunctions = {
      name: (a: Album, b: Album) => a.collectionName.localeCompare(b.collectionName),
      date: (a: Album, b: Album) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime()
    };
    
    const sortFn = sortFunctions[this.sortOption as keyof typeof sortFunctions];
    if (sortFn) {
      this.albums.sort(sortFn);
    }
    this.loadInitialBatch();
  }
}