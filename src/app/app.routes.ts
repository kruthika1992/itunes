import { Routes } from '@angular/router';
import { AlbumListComponent } from './pages/album-list/album-list.component';
import { AlbumDetailComponent } from './pages/album-detail/album-detail.component';

export const routes: Routes = [
  { path: '', component: AlbumListComponent },
  { path: 'album/:id', component: AlbumDetailComponent }
];