export interface Album {
  collectionId: number;
  artistName: string;
  collectionName: string;
  artworkUrl100: string;
  releaseDate: string;
  trackCount: number;
}


export interface Track {
  trackName: string;
  trackTimeMillis?: number;
  previewUrl?: string;
}