# iTunes Album Explorer

Browse and explore music albums from iTunes. Search for artists, preview tracks, and view album details.

Built with Angular 20. Tested on Chrome 146 (works on Firefox, Safari, and Edge too).

## Features

- Search albums by artist or album name
- Sort by name or release date
- Grid layout on desktop, list view on mobile
- Infinite scrolling (25 albums at a time)
- Album details with full track listing
- 30-second track previews
- Server-side rendering for deep links
- Mobile-first responsive design

## Getting Started

### Quick Start

````bash
npm install
npm start
```

Open http://localhost:4200

Deep links won't work in this mode - use SSR for that.

### With SSR

````bash
npm run build
npm run serve:ssr:itunes-microsite
```

Open http://localhost:4000

## Tech Stack

- Angular 20 (standalone components)
- TypeScript
- RxJS
- SCSS (mobile-first)
- Jasmine/Karma
- Angular SSR
- Express
- iTunes API

## Testing

````bash
npm test
```

32 tests pass.

## Building

````bash
ng build
```

Production:
````bash
ng build --configuration production
```

## Development

- npm start - Dev server (4200)
- npm test - Run tests
- ng test - Watch mode
- npm run build - Build with SSR
- npm run serve:ssr:itunes-microsite - SSR server (4000)

## API

iTunes Search: https://itunes.apple.com/search  
No key needed, ~20 req/min

## License

MIT
